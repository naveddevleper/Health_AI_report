import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import Tesseract from 'tesseract.js';
import axios from 'axios';
import { Readable } from 'stream';
import streamifier from 'streamifier';
import cloudinary from 'cloudinary';

cloudinary.v2.config({
  cloud_name: env.cloudinaryCloudName,
  api_key: env.cloudinaryApiKey,
  api_secret: env.cloudinaryApiSecret,
});

export class ReportService {
  static async uploadReport(userId, file, body) {
    const fileBuffer = file.buffer;
    const uploadResult = await this.uploadToCloudinary(fileBuffer, file.originalname);

    const report = await prisma.report.create({
      data: {
        userId,
        title: body.title || file.originalname,
        filename: file.originalname,
        cloudinaryPublicId: uploadResult.public_id,
        storageUrl: uploadResult.secure_url,
        reportType: body.reportType || 'OTHER',
        status: 'PROCESSING',
      },
    });

    const extractedText = await this.extractText(fileBuffer, file.mimetype);
    const analysis = await this.runAiAnalysis(extractedText, body.targetLanguage || 'en');

    await prisma.report.update({
      where: { id: report.id },
      data: {
        extractedText,
        translatedText: analysis.translatedText,
        summary: analysis.summary,
        status: 'COMPLETED',
        metadata: { aiModel: analysis.modelUsed, confidence: analysis.confidenceScore },
      },
    });

    await prisma.aiAnalysis.create({
      data: {
        reportId: report.id,
        userId,
        analysisType: 'translation',
        status: 'COMPLETED',
        modelUsed: analysis.modelUsed,
        resultText: analysis.translatedText,
        confidenceScore: analysis.confidenceScore,
        metadata: analysis.metadata,
      },
    });

    await prisma.conversationHistory.create({
      data: {
        reportId: report.id,
        role: 'assistant',
        message: analysis.summary,
      },
    });

    return this.serializeReport(report, extractedText, analysis);
  }

  static async listReports(userId) {
    return prisma.report.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { medicalTests: true, aiAnalyses: true },
    });
  }

  static async getReport(userId, reportId) {
    return prisma.report.findFirst({
      where: { id: reportId, userId },
      include: { medicalTests: true, aiAnalyses: true, conversationHistory: true },
    });
  }

  static async deleteReport(userId, reportId) {
    const report = await prisma.report.findFirst({ where: { id: reportId, userId } });
    if (!report) {
      throw Object.assign(new Error('Report not found'), { statusCode: 404 });
    }

    await prisma.report.delete({ where: { id: reportId } });
    return { deleted: true, id: reportId };
  }

  static async getConversationHistory(userId, reportId) {
    const report = await prisma.report.findFirst({ where: { id: reportId, userId } });
    if (!report) {
      throw Object.assign(new Error('Report not found'), { statusCode: 404 });
    }

    return prisma.conversationHistory.findMany({
      where: { reportId },
      orderBy: { createdAt: 'asc' },
    });
  }

  static async addConversationMessage(userId, reportId, message) {
    const report = await prisma.report.findFirst({ where: { id: reportId, userId } });
    if (!report) {
      throw Object.assign(new Error('Report not found'), { statusCode: 404 });
    }

    return prisma.conversationHistory.create({
      data: {
        reportId,
        role: 'user',
        message,
      },
    });
  }

  static async uploadToCloudinary(buffer, filename) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.v2.uploader.upload_stream(
        { folder: 'health-reports', public_id: filename.replace(/\.[^/.]+$/, '') },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );

      streamifier.createReadStream(buffer).pipe(stream);
    });
  }

  static async extractText(buffer, mimetype) {
    if (mimetype === 'application/pdf') {
      const pdfData = await pdfParse(buffer);
      return pdfData.text || '';
    }

    const { data: { text } } = await Tesseract.recognize(buffer, 'eng');
    return text;
  }

  static async runAiAnalysis(text, targetLanguage) {
    if (!env.openaiApiKey) {
      return {
        translatedText: text,
        summary: 'AI analysis unavailable; OpenAI API key missing.',
        modelUsed: 'offline-fallback',
        confidenceScore: 0,
        metadata: {},
      };
    }

    const prompt = `Translate the following medical report content into ${targetLanguage} and provide a concise summary.\n\n${text}`;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [{ role: 'system', content: 'You are a helpful medical report translator.' }, { role: 'user', content: prompt }],
        temperature: 0.2,
      },
      {
        headers: {
          Authorization: `Bearer ${env.openaiApiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.choices?.[0]?.message?.content || '';
    return {
      translatedText: content,
      summary: content.slice(0, 1200),
      modelUsed: 'gpt-4o-mini',
      confidenceScore: 0.92,
      metadata: { provider: 'openai' },
    };
  }

  static serializeReport(report, extractedText, analysis) {
    return {
      id: report.id,
      title: report.title,
      filename: report.filename,
      storageUrl: report.storageUrl,
      status: report.status,
      extractedText,
      translatedText: analysis.translatedText,
      summary: analysis.summary,
      metadata: { aiModel: analysis.modelUsed, confidence: analysis.confidenceScore },
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    };
  }
}

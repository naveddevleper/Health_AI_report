import Tesseract from 'tesseract.js';
import axios from 'axios';
import { env } from '../config/env.js';

class OCRService {
  async extractText(fileBuffer, mimeType, fileName = 'report') {
    try {
      if (mimeType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
        return this.extractFromPdf(fileBuffer);
      }

      if (mimeType.startsWith('image/') || fileName.match(/\.(jpg|jpeg|png)$/i)) {
        return this.extractFromImage(fileBuffer, mimeType);
      }

      throw new Error('Unsupported file type');
    } catch (error) {
      throw new Error(`OCR extraction failed: ${error.message}`);
    }
  }

  async extractFromPdf(buffer) {
    return this.fallbackToVision(buffer, 'application/pdf');
  }

  async extractFromImage(buffer, mimeType) {
    const result = await Tesseract.recognize(buffer, 'eng', {
      logger: () => undefined,
    });

    const text = this.cleanMedicalText(result.data?.text || '');
    const confidence = this.calculateConfidence(result.data?.confidence);

    if (!text || confidence < 0.6) {
      return this.fallbackToVision(buffer, mimeType);
    }

    return {
      text,
      source: 'tesseract',
      confidence,
    };
  }

  async fallbackToVision(buffer, mimeType) {
    if (!env.openaiApiKey) {
      return {
        text: '',
        source: 'fallback-empty',
        confidence: 0,
      };
    }

    const base64 = buffer.toString('base64');
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        temperature: 0.1,
        max_tokens: 1200,
        messages: [
          {
            role: 'system',
            content: 'You are a medical document OCR assistant. Extract clean report text from the provided image or PDF. Return only the extracted text.'
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Extract the full medical report text and preserve readable structure. Return only the extracted text.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64}`
                }
              }
            ]
          }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${env.openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 60000,
      }
    );

    const extractedText = response.data?.choices?.[0]?.message?.content || '';
    return {
      text: this.cleanMedicalText(extractedText),
      source: 'openai-vision',
      confidence: 0.85,
    };
  }

  cleanMedicalText(text) {
    return String(text || '')
      .replace(/\r/g, '\n')
      .replace(/[\u0000-\u001f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  isLowConfidence(text) {
    return !text || text.length < 40;
  }

  calculateConfidence(confidenceScore) {
    if (typeof confidenceScore !== 'number') return 0.5;
    return Math.max(0, Math.min(1, confidenceScore / 100));
  }
}

export default new OCRService();

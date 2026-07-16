import axios from 'axios';
import { env } from '../config/env.js';

class AIService {
  constructor() {
    this.apiKey = env.openaiApiKey;
    this.baseUrl = 'https://api.openai.com/v1';
    this.model = 'gpt-4o-mini';
  }

  async analyzeReportText(extractedText, options = {}) {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is not configured');
    }

    const sanitizedText = this.sanitizeText(extractedText);
    const payload = {
      model: this.model,
      temperature: 0.1,
      max_tokens: 1200,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: this.buildSystemPrompt(),
        },
        {
          role: 'user',
          content: this.buildUserPrompt(sanitizedText, options),
        },
      ],
    };

    return this.callWithRetry(payload);
  }

  buildSystemPrompt() {
    return [
      'You are an expert medical report analysis assistant.',
      'You must return ONLY valid JSON.',
      'Do not include markdown, commentary, or prose outside the JSON object.',
      'Infer clinically relevant insights from the provided report text.',
      'Use concise, structured fields only.',
      'If information is missing, use empty arrays or null values.',
    ].join(' ');
  }

  buildUserPrompt(text, options = {}) {
    const targetLanguage = options.targetLanguage || 'en';
    return [
      `Analyze the following medical report text.`,
      `Return a JSON object with exactly these keys: summary, abnormalTests, normalTests, recommendations, doctorQuestions, riskLevel, nextSteps.`,
      `The output must be valid JSON only.`,
      `The summary should be concise and patient-friendly.`,
      `abnormalTests and normalTests must be arrays of strings.`,
      `recommendations must be an array of strings.`,
      `doctorQuestions must be an array of strings.`,
      `riskLevel must be one of: low, medium, high, critical.`,
      `nextSteps must be an array of strings.`,
      `Translate the response into ${targetLanguage} if possible.`,
      `Report text:`,
      text,
    ].join('\n');
  }

  sanitizeText(text) {
    if (!text) return '';
    return String(text)
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 12000);
  }

  async callWithRetry(payload, attempt = 1) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );

      const content = response.data?.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('OpenAI returned an empty response');
      }

      return this.parseResponse(content);
    } catch (error) {
      if (attempt < 3) {
        await this.delay(1000 * attempt);
        return this.callWithRetry(payload, attempt + 1);
      }
      throw new Error(`AI analysis failed after retries: ${error.message}`);
    }
  }

  parseResponse(content) {
    try {
      const parsed = JSON.parse(content);
      return {
        summary: parsed.summary || '',
        abnormalTests: Array.isArray(parsed.abnormalTests) ? parsed.abnormalTests : [],
        normalTests: Array.isArray(parsed.normalTests) ? parsed.normalTests : [],
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
        doctorQuestions: Array.isArray(parsed.doctorQuestions) ? parsed.doctorQuestions : [],
        riskLevel: parsed.riskLevel || 'medium',
        nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : [],
      };
    } catch (error) {
      throw new Error(`Invalid JSON returned by AI service: ${error.message}`);
    }
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export default new AIService();

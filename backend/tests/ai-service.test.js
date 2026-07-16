import { jest } from '@jest/globals';
import AIService from '../src/services/AIService.js';

const mockPost = jest.fn();

jest.unstable_mockModule('axios', () => ({
  default: {
    post: mockPost,
  },
}));

const axios = (await import('axios')).default;
const AIServiceModule = await import('../src/services/AIService.js');
const AIService = AIServiceModule.default;

describe('AIService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AIService.apiKey = 'test-key';
  });

  it('parses structured JSON responses', async () => {
    axios.post.mockResolvedValue({
      data: {
        choices: [{ message: { content: JSON.stringify({ summary: 'ok', abnormalTests: ['A'], normalTests: ['B'], recommendations: ['C'], doctorQuestions: ['D'], riskLevel: 'low', nextSteps: ['E'] }) } }],
      },
    });

    mockPost.mockResolvedValue({
      data: {
        choices: [{ message: { content: JSON.stringify({ summary: 'ok', abnormalTests: ['A'], normalTests: ['B'], recommendations: ['C'], doctorQuestions: ['D'], riskLevel: 'low', nextSteps: ['E'] }) } }],
      },
    });

    const result = await AIService.analyzeReportText('Test report');

    expect(result.summary).toBe('ok');
    expect(result.abnormalTests).toEqual(['A']);
    expect(result.riskLevel).toBe('low');
  });

  it('throws when no API key is configured', async () => {
    AIService.apiKey = null;
    await expect(AIService.analyzeReportText('Test')).rejects.toThrow('OpenAI API key is not configured');
  });
});

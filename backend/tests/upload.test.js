import request from 'supertest';
import app from '../src/app.js';
import { jest } from '@jest/globals';

process.env.DATABASE_URL = 'postgresql://localhost:5432/test';

const reportControllerMock = {
  upload: async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    return res.status(201).json({ id: '1', status: 'COMPLETED' });
  },
};

jest.unstable_mockModule('../src/controllers/report.controller.js', () => ({
  ReportController: reportControllerMock,
}));

jest.unstable_mockModule('../src/middleware/auth.js', () => ({
  authenticate: (req, _res, next) => {
    req.user = { id: '1', role: 'PATIENT', isActive: true };
    next();
  },
}));

describe('Report upload API', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects missing file uploads', async () => {
    const response = await request(app).post('/api/reports').set('Authorization', 'Bearer test-token');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('No file uploaded');
  });

  it('uploads a report when file is present', async () => {
    const response = await request(app)
      .post('/api/reports')
      .set('Authorization', 'Bearer test-token')
      .attach('file', Buffer.from('fake pdf'), { filename: 'report.pdf', contentType: 'application/pdf' });

    expect(response.status).toBe(201);
    expect(response.body.id).toBe('1');
  });
});

import multer from 'multer';
import { ReportService } from '../services/report.service.js';

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

export class ReportController {
  static uploadMiddleware() {
    return upload.single('file');
  }

  static async upload(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const result = await ReportService.uploadReport(req.user.id, req.file, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async list(req, res, next) {
    try {
      const reports = await ReportService.listReports(req.user.id);
      res.json(reports);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const report = await ReportService.getReport(req.user.id, req.params.id);
      if (!report) {
        return res.status(404).json({ message: 'Report not found' });
      }
      res.json(report);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const result = await ReportService.deleteReport(req.user.id, req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async conversationHistory(req, res, next) {
    try {
      const history = await ReportService.getConversationHistory(req.user.id, req.params.id);
      res.json(history);
    } catch (error) {
      next(error);
    }
  }

  static async addConversationMessage(req, res, next) {
    try {
      const message = await ReportService.addConversationMessage(req.user.id, req.params.id, req.body.message);
      res.status(201).json(message);
    } catch (error) {
      next(error);
    }
  }
}

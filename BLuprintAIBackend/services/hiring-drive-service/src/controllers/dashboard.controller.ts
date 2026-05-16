import { Request, Response } from 'express';
import dashboardService from '../services/dashboard.service';
import { sendSuccess, sendError } from '../utils/response';

class DashboardController {
  /**
   * Get dashboard overview statistics
   * GET /dashboard/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await dashboardService.getDashboardStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get candidate insights
   * GET /dashboard/candidate-insights
   */
  async getCandidateInsights(_req: Request, res: Response): Promise<void> {
    try {
      const insights = await dashboardService.getCandidateInsights();
      sendSuccess(res, insights);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get candidates by skills
   * GET /dashboard/candidates-by-skills
   */
  async getCandidatesBySkills(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const data = await dashboardService.getCandidatesBySkills(limit);
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get hiring drive performance
   * GET /dashboard/drive-performance
   */
  async getHiringDrivePerformance(_req: Request, res: Response): Promise<void> {
    try {
      const data = await dashboardService.getHiringDrivePerformance();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get COE performance
   * GET /dashboard/coe-performance
   */
  async getCOEPerformance(_req: Request, res: Response): Promise<void> {
    try {
      const data = await dashboardService.getCOEPerformance();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new DashboardController();
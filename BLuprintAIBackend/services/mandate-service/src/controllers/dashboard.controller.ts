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
   * Get LOI insights
   * GET /dashboard/loi-insights
   */
  async getLOIInsights(_req: Request, res: Response): Promise<void> {
    try {
      const insights = await dashboardService.getLOIInsights();
      sendSuccess(res, insights);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get mandates by client
   * GET /dashboard/mandates-by-client
   */
  async getMandatesByClient(_req: Request, res: Response): Promise<void> {
    try {
      const data = await dashboardService.getMandatesByClient();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get requirements by tech stack
   * GET /dashboard/requirements-by-tech
   */
  async getRequirementsByTechStack(_req: Request, res: Response): Promise<void> {
    try {
      const data = await dashboardService.getRequirementsByTechStack();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get mapping pipeline summary
   * GET /dashboard/mapping-pipeline
   */
  async getMappingPipelineSummary(_req: Request, res: Response): Promise<void> {
    try {
      const data = await dashboardService.getMappingPipelineSummary();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new DashboardController();
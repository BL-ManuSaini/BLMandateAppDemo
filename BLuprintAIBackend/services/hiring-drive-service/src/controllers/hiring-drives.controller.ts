import { Request, Response } from 'express';
import { z } from 'zod';
import hiringDriveService from '../services/hiring-drives.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { DriveStatus } from 'shared';

// Validation schemas
const createHiringDriveSchema = z.object({
  coeId: z.string().min(1, 'COE ID is required'),
  driveName: z.string().min(2, 'Drive name must be at least 2 characters'),
  date: z.string().datetime('Invalid date format'),
  venue: z.string().optional(),
  techCovered: z.array(z.string()).optional(),
  coordinatorId: z.string().optional(),
  notes: z.string().optional(),
  status: z.nativeEnum(DriveStatus).optional(),
});

const updateHiringDriveSchema = z.object({
  driveName: z.string().min(2).optional(),
  date: z.string().datetime().optional(),
  venue: z.string().optional(),
  techCovered: z.array(z.string()).optional(),
  coordinatorId: z.string().optional(),
  notes: z.string().optional(),
  status: z.nativeEnum(DriveStatus).optional(),
});

const filterQuerySchema = z.object({
  search: z.string().optional(),
  status: z.nativeEnum(DriveStatus).optional(),
  coeId: z.string().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
});

class HiringDrivesController {
  /**
   * List all hiring drives
   * GET /hiring-drives
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { search, status, coeId, fromDate, toDate } = req.query as any;
        const drives = await hiringDriveService.findAll({ search, status, coeId, fromDate, toDate });
        sendSuccess(res, drives);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get hiring drive by ID
   * GET /hiring-drives/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const drive = await hiringDriveService.findById(id);

      if (!drive) {
        sendNotFound(res, 'Hiring drive not found');
        return;
      }

      sendSuccess(res, drive);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create hiring drive
   * POST /hiring-drives
   */
  create = [
    validateBody(createHiringDriveSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const drive = await hiringDriveService.create(req.body);
        sendCreated(res, drive, 'Hiring drive created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update hiring drive
   * PATCH /hiring-drives/:id
   */
  update = [
    validateBody(updateHiringDriveSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const drive = await hiringDriveService.update(id, req.body);

        if (!drive) {
          sendNotFound(res, 'Hiring drive not found');
          return;
        }

        sendSuccess(res, drive, 200, 'Hiring drive updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete hiring drive
   * DELETE /hiring-drives/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await hiringDriveService.delete(id);
      sendSuccess(res, null, 200, 'Hiring drive deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get hiring drives by COE
   * GET /hiring-drives/coe/:coeId
   */
  async getByCoe(req: Request, res: Response): Promise<void> {
    try {
      const { coeId } = req.params;
      const drives = await hiringDriveService.findByCoeId(coeId);
      sendSuccess(res, drives);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get upcoming drives
   * GET /hiring-drives/upcoming
   */
  async getUpcoming(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const drives = await hiringDriveService.getUpcoming(limit);
      sendSuccess(res, drives);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get hiring drive statistics
   * GET /hiring-drives/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await hiringDriveService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new HiringDrivesController();
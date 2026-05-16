import { Request, Response } from 'express';
import { z } from 'zod';
import coeService from '../services/coes.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody } from '../middleware/validation.middleware';

// Validation schemas
const createCOESchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  location: z.string().optional(),
  spoc: z.string().optional(),
  studentsCount: z.coerce.number().min(0).optional(),
});

const updateCOESchema = z.object({
  name: z.string().min(2).optional(),
  location: z.string().optional(),
  spoc: z.string().optional(),
  studentsCount: z.coerce.number().min(0).optional(),
});

class COEsController {
  /**
   * List all COEs
   * GET /coes
   */
  async list(_req: Request, res: Response): Promise<void> {
    try {
      const coes = await coeService.findAll();
      sendSuccess(res, coes);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get COE by ID
   * GET /coes/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const coe = await coeService.findById(id);

      if (!coe) {
        sendNotFound(res, 'COE not found');
        return;
      }

      sendSuccess(res, coe);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create COE
   * POST /coes
   */
  create = [
    validateBody(createCOESchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const coe = await coeService.create(req.body);
        sendCreated(res, coe, 'COE created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update COE
   * PATCH /coes/:id
   */
  update = [
    validateBody(updateCOESchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const coe = await coeService.update(id, req.body);

        if (!coe) {
          sendNotFound(res, 'COE not found');
          return;
        }

        sendSuccess(res, coe, 200, 'COE updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete COE
   * DELETE /coes/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await coeService.delete(id);
      sendSuccess(res, null, 200, 'COE deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }
}

export default new COEsController();
import { Request, Response } from 'express';
import { z } from 'zod';
import mandateService from '../services/mandates.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { MandateStatus } from 'shared';

// Validation schemas
const createMandateSchema = z.object({
  clientId: z.string().uuid().optional(),
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  shortName: z.string().optional(),
  mandateType: z.string().min(1, 'Mandate type is required'),
  contractRef: z.string().optional(),
  startDate: z.string().datetime().optional(),
  onboardingDate: z.string().datetime().optional(),
  locations: z.array(z.string()).optional(),
  notes: z.string().optional(),
  status: z.nativeEnum(MandateStatus).optional(),
  createdBy: z.string().optional(),
});

const updateMandateSchema = z.object({
  clientId: z.string().uuid().optional(),
  companyName: z.string().min(2).optional(),
  shortName: z.string().optional(),
  mandateType: z.string().min(1).optional(),
  contractRef: z.string().optional(),
  startDate: z.string().datetime().optional(),
  onboardingDate: z.string().datetime().optional(),
  locations: z.array(z.string()).optional(),
  notes: z.string().optional(),
  status: z.nativeEnum(MandateStatus).optional(),
});

const filterQuerySchema = z.object({
  search: z.string().optional(),
  status: z.nativeEnum(MandateStatus).optional(),
  clientId: z.string().uuid().optional(),
});

class MandatesController {
  /**
   * List all mandates
   * GET /mandates
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { search, status, clientId } = req.query as any;
        const mandates = await mandateService.findAll({ search, status, clientId });
        sendSuccess(res, mandates);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get mandate by ID
   * GET /mandates/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const mandate = await mandateService.findById(id);

      if (!mandate) {
        sendNotFound(res, 'Mandate not found');
        return;
      }

      sendSuccess(res, mandate);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create mandate
   * POST /mandates
   */
  create = [
    validateBody(createMandateSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const mandate = await mandateService.create(req.body);
        sendCreated(res, mandate, 'Mandate created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update mandate
   * PATCH /mandates/:id
   */
  update = [
    validateBody(updateMandateSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const mandate = await mandateService.update(id, req.body);

        if (!mandate) {
          sendNotFound(res, 'Mandate not found');
          return;
        }

        sendSuccess(res, mandate, 200, 'Mandate updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete mandate
   * DELETE /mandates/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await mandateService.delete(id);
      sendSuccess(res, null, 200, 'Mandate archived successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get mandates by client
   * GET /mandates/client/:clientId
   */
  async getByClient(req: Request, res: Response): Promise<void> {
    try {
      const { clientId } = req.params;
      const mandates = await mandateService.findByClientId(clientId);
      sendSuccess(res, mandates);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get mandate statistics
   * GET /mandates/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await mandateService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new MandatesController();
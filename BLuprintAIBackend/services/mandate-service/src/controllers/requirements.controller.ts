import { Request, Response } from 'express';
import { z } from 'zod';
import requirementService from '../services/requirements.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { RequirementStatus } from 'shared';

// Validation schemas
const createRequirementSchema = z.object({
  mandateId: z.string().uuid('Mandate ID must be a valid UUID'),
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  requirementCode: z.string().optional(),
  techStack: z.string().min(1, 'Tech stack is required'),
  intakeType: z.string().min(1, 'Intake type is required'),
  expLevel: z.string().optional(),
  location: z.string().min(1, 'Location is required'),
  onboardingDate: z.string().datetime().optional(),
  openPositions: z.number().int().min(0).optional(),
  status: z.nativeEnum(RequirementStatus).optional(),
  targetCoeIds: z.array(z.string()).optional(),
});

const updateRequirementSchema = z.object({
  companyName: z.string().min(2).optional(),
  techStack: z.string().min(1).optional(),
  intakeType: z.string().min(1).optional(),
  expLevel: z.string().optional(),
  location: z.string().min(1).optional(),
  onboardingDate: z.string().datetime().optional(),
  openPositions: z.number().int().min(0).optional(),
  filledPositions: z.number().int().min(0).optional(),
  status: z.nativeEnum(RequirementStatus).optional(),
  targetCoeIds: z.array(z.string()).optional(),
});

const filterQuerySchema = z.object({
  search: z.string().optional(),
  status: z.nativeEnum(RequirementStatus).optional(),
  mandateId: z.string().uuid().optional(),
  techStack: z.string().optional(),
});

class RequirementsController {
  /**
   * List all requirements
   * GET /requirements
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { search, status, mandateId, techStack } = req.query as any;
        const requirements = await requirementService.findAll({ search, status, mandateId, techStack });
        sendSuccess(res, requirements);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get requirement by ID
   * GET /requirements/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const requirement = await requirementService.findById(id);

      if (!requirement) {
        sendNotFound(res, 'Requirement not found');
        return;
      }

      sendSuccess(res, requirement);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create requirement
   * POST /requirements
   */
  create = [
    validateBody(createRequirementSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const requirement = await requirementService.create(req.body);
        sendCreated(res, requirement, 'Requirement created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update requirement
   * PATCH /requirements/:id
   */
  update = [
    validateBody(updateRequirementSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const requirement = await requirementService.update(id, req.body);

        if (!requirement) {
          sendNotFound(res, 'Requirement not found');
          return;
        }

        sendSuccess(res, requirement, 200, 'Requirement updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete requirement
   * DELETE /requirements/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await requirementService.delete(id);
      sendSuccess(res, null, 200, 'Requirement closed successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get requirements by mandate
   * GET /requirements/mandate/:mandateId
   */
  async getByMandate(req: Request, res: Response): Promise<void> {
    try {
      const { mandateId } = req.params;
      const requirements = await requirementService.findByMandateId(mandateId);
      sendSuccess(res, requirements);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get requirement statistics
   * GET /requirements/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await requirementService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new RequirementsController();
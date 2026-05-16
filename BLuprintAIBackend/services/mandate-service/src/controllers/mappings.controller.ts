import { Request, Response } from 'express';
import { z } from 'zod';
import mappingService from '../services/mappings.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { MappingStatus, AllocationType } from 'shared';

// Validation schemas
const createMappingSchema = z.object({
  requirementId: z.string().uuid('Requirement ID must be a valid UUID'),
  status: z.nativeEnum(MappingStatus).optional(),
  createdBy: z.string().optional(),
  currentOwnerRole: z.string().optional(),
  notes: z.string().optional(),
});

const updateMappingSchema = z.object({
  status: z.nativeEnum(MappingStatus).optional(),
  currentOwnerRole: z.string().optional(),
  notes: z.string().optional(),
});

const createLineItemSchema = z.object({
  candidateId: z.string().min(1, 'Candidate ID is required'),
  proposedTech: z.string().optional(),
  allocationType: z.nativeEnum(AllocationType).optional(),
});

const filterQuerySchema = z.object({
  search: z.string().optional(),
  status: z.nativeEnum(MappingStatus).optional(),
  requirementId: z.string().uuid().optional(),
});

class MappingsController {
  /**
   * List all mappings
   * GET /mappings
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { search, status, requirementId } = req.query as any;
        const mappings = await mappingService.findAll({ search, status, requirementId });
        sendSuccess(res, mappings);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get mapping by ID
   * GET /mappings/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const mapping = await mappingService.findById(id);

      if (!mapping) {
        sendNotFound(res, 'Mapping not found');
        return;
      }

      sendSuccess(res, mapping);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create mapping
   * POST /mappings
   */
  create = [
    validateBody(createMappingSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const mapping = await mappingService.create(req.body);
        sendCreated(res, mapping, 'Mapping created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update mapping
   * PATCH /mappings/:id
   */
  update = [
    validateBody(updateMappingSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const mapping = await mappingService.update(id, req.body);

        if (!mapping) {
          sendNotFound(res, 'Mapping not found');
          return;
        }

        sendSuccess(res, mapping, 200, 'Mapping updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete mapping
   * DELETE /mappings/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await mappingService.delete(id);
      sendSuccess(res, null, 200, 'Mapping deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get mappings by requirement
   * GET /mappings/requirement/:requirementId
   */
  async getByRequirement(req: Request, res: Response): Promise<void> {
    try {
      const { requirementId } = req.params;
      const mappings = await mappingService.findByRequirementId(requirementId);
      sendSuccess(res, mappings);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Add line item to mapping
   * POST /mappings/:id/line-items
   */
  addLineItem = [
    validateBody(createLineItemSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const lineItem = await mappingService.addLineItem({
          mappingId: id,
          ...req.body,
        });
        sendCreated(res, lineItem, 'Line item added successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Remove line item from mapping
   * DELETE /mappings/:id/line-items/:lineItemId
   */
  async removeLineItem(req: Request, res: Response): Promise<void> {
    try {
      const { lineItemId } = req.params;
      await mappingService.removeLineItem(lineItemId);
      sendSuccess(res, null, 200, 'Line item removed successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get mapping statistics
   * GET /mappings/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await mappingService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new MappingsController();
import { Request, Response } from 'express';
import { z } from 'zod';
import clientService from '../services/clients.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';

// Validation schemas
const createClientSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  shortCode: z.string().optional(),
  accountOwner: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.string().optional(),
});

const updateClientSchema = z.object({
  name: z.string().min(2).optional(),
  shortCode: z.string().optional(),
  accountOwner: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.string().optional(),
});

const filterQuerySchema = z.object({
  search: z.string().optional(),
  status: z.string().optional(),
});

class ClientsController {
  /**
   * List all clients
   * GET /clients
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { search, status } = req.query as any;
        const clients = await clientService.findAll({ search, status });
        sendSuccess(res, clients);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get client by ID
   * GET /clients/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const client = await clientService.findById(id);

      if (!client) {
        sendNotFound(res, 'Client not found');
        return;
      }

      sendSuccess(res, client);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create client
   * POST /clients
   */
  create = [
    validateBody(createClientSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const client = await clientService.create(req.body);
        sendCreated(res, client, 'Client created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update client
   * PATCH /clients/:id
   */
  update = [
    validateBody(updateClientSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const client = await clientService.update(id, req.body);

        if (!client) {
          sendNotFound(res, 'Client not found');
          return;
        }

        sendSuccess(res, client, 200, 'Client updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete client
   * DELETE /clients/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await clientService.delete(id);
      sendSuccess(res, null, 200, 'Client deactivated successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }
}

export default new ClientsController();
import type { Request, Response } from 'express';
import { statsService } from '../services/stats.service';
import { sendSuccess } from '../utils/api-response';
import { valid } from '../middleware/validate';

export const statsController = {
  async event(req: Request, res: Response) {
    sendSuccess(res, {
      stats: await statsService.forEvent(valid<{ id: string }>(req, 'params').id),
    });
  },
  async overview(_req: Request, res: Response) {
    sendSuccess(res, { overview: await statsService.overview() });
  },
};

import type { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { sendSuccess } from '../utils/api-response';
import { valid } from '../middleware/validate';
import type { LoginInput, RegisterInput } from '../validators/auth.validator';

export const authController = {
  async register(req: Request, res: Response) {
    const user = await authService.register(valid<RegisterInput>(req, 'body'));
    sendSuccess(res, { user }, 201);
  },
  async login(req: Request, res: Response) {
    sendSuccess(res, await authService.login(valid<LoginInput>(req, 'body')));
  },
  async me(req: Request, res: Response) {
    sendSuccess(res, { user: await authService.me(req.user!.id) });
  },
};

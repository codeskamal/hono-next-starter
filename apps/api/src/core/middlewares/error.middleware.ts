import { Context } from 'hono';
import { logger } from '../utils/logger.util';
import { sendError } from '../utils/response.util';

// Central Functional Error Handler catching all unexpected runtime crashes
export const globalErrorHandler = (err: Error, c: Context) => {
  logger.error(`Unhandle Exception caught at route: ${c.req.url}`, err);

  // Zod mapping custom checks or standard database connection drops
  if (err.name === 'ZodError') {
    return sendError(c, 'Validation Failed', 400, err);
  }

  return sendError(c, 'Internal Server Error', 500);
};

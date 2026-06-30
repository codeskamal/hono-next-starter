import { Context } from 'hono';

// JSend standard format responder for frontend uniformity
export const sendSuccess = (
  c: Context,
  data: any,
  message = 'Success',
  statusCode: 200 | 201 = 200,
) => {
  return c.json(
    {
      success: true,
      message,
      data,
    },
    statusCode,
  );
};

export const sendError = (c: Context, message: string, statusCode: number = 400, details?: any) => {
  return c.json(
    {
      success: false,
      message,
      ...(details && { details }),
    },
    statusCode as any,
  );
};

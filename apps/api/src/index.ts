import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import { hasPermission, Role } from '@hono-next/rbac';
import * as dotenv from 'dotenv';
dotenv.config();

// 1. App Context Variables ko strongly type karte hain
type Env = {
  Variables: {
    tenantId: string;
    userRole: Role;
    userId: string;
  };
};

// Base path define karte hain /api ke sath
const app = new Hono<Env>().basePath('/api');

app.use(
  '*',
  cors({
    origin: 'http://localhost:3000', // Next.js frontend ka URL
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'x-tenant-id', 'x-user-role'],
    exposeHeaders: ['Content-Length'],
    maxAge: 600,
    credentials: true,
  }),
);

// 2. Global Tenant & Session Interceptor (Middleware)
// Real world mein aap yahan JWT decode karke user details aur tenant nikaloge
app.use('*', async (c, next) => {
  const tenantHeader = c.req.header('x-tenant-id');
  const userRoleHeader = c.req.header('x-user-role') as Role;

  if (!tenantHeader) {
    return c.json({ error: 'Unauthorized: Missing Tenant Identification ID' }, 401);
  }

  // Pure request lifecycle ke liye values state mein set kar dete hain
  c.set('tenantId', tenantHeader);
  c.set('userRole', userRoleHeader || 'member');
  c.set('userId', 'mock-user-id-123');

  await next();
});

// 3. Typesafe Route with Validation & RBAC Check
const projectsRoute = app.post(
  '/projects',
  zValidator(
    'json',
    z.object({
      name: z.string().min(3, 'Project name must be at least 3 characters'),
      description: z.string().optional(),
    }),
  ),
  async (c) => {
    const role = c.get('userRole');
    const tenantId = c.get('tenantId');

    // 🔒 Shared RBAC Engine se check karte hain permission hai ya nahi
    if (!hasPermission(role, 'projects', 'create')) {
      return c.json({ error: 'Forbidden: Insufficient Permissions for this action' }, 403);
    }

    const body = c.req.valid('json');

    // Note: Drizzle database operations mein hum yahan filters mein `tenantId` match karenge.
    return c.json(
      {
        success: true,
        message: `Project created successfully!`,
        metadata: {
          isolatedTenantId: tenantId,
          actorRole: role,
        },
        data: body,
      },
      201,
    );
  },
);

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 4000;
serve(
  {
    fetch: app.fetch,
    port: PORT,
  },
  (info) => {
    console.log(`🚀 Hono Backend Server is running on http://localhost:${info.port}`);
  },
);

// 💥 THE MASTER STROKE: Frontend ke liye types export karna (Hono RPC feature)
export type AppType = typeof projectsRoute;

export default app;

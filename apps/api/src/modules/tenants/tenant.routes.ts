import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { handleCreateTenant, handleGetTenant } from './tenant.controller';
import { TENANT_VALIDATION } from './tenant.constants';
import { checkPermission } from '../../core/middlewares/rbac'; // Central RBAC middleware logic

const tenantRouter = new Hono();

// Explicit Inputs Contract Scheme
const tenantRegisterSchema = z.object({
  name: z.string().min(2, 'Tenant company name must have at least 2 chars'),
  slug: z
    .string()
    .min(2)
    .regex(
      TENANT_VALIDATION.SLUG_REGEX,
      'Slug must contain only lower-case alphanumerics and hyphens',
    ),
});

// Composed Functional Endpoints Pipeline
tenantRouter.get('/:idOrSlug', handleGetTenant);
tenantRouter.post('/', zValidator('json', tenantRegisterSchema), handleCreateTenant);

export const tenantRoutes = tenantRouter;

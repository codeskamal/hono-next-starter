import { Context } from 'hono';
import { createTenantWorkspace, findTenantByIdOrSlug } from './tenant.service';
import { sendSuccess, sendError } from '../../core/utils/response.util';
import { TENANT_MESSAGES } from './tenant.constants';
import { logger } from '../../core/utils/logger.util';

// Functional Controller for fetching tenant specific specs
export const handleGetTenant = async (c: Context) => {
  const idOrSlug = c.req.param('idOrSlug');

  const tenant = await findTenantByIdOrSlug(idOrSlug);
  if (!tenant) {
    logger.warn(`Search miss on Tenant profiles: ${idOrSlug}`);
    return sendError(c, TENANT_MESSAGES.NOT_FOUND, 404);
  }

  return sendSuccess(c, tenant, TENANT_MESSAGES.FETCHED);
};

// Functional Controller executing workspace setup
export const handleCreateTenant = async (c: Context) => {
  // Safe extraction based on upstream Zod Validation verification
  const { name, slug } = c.req.valid('json' as any);

  try {
    const tenantWorkspace = await createTenantWorkspace(name, slug);
    return sendSuccess(c, tenantWorkspace, TENANT_MESSAGES.CREATED, 201);
  } catch (error: any) {
    if (error.message === 'TENANT_DUPLICATE_SLUG') {
      return sendError(c, TENANT_MESSAGES.ALREADY_EXISTS, 409);
    }
    throw error; // Let global error middleware take care of other generic faults
  }
};

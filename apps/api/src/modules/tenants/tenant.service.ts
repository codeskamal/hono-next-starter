import { db } from '../../config/db';
import { tenants } from '@hono-next/db';
import { eq, or } from 'drizzle-orm';
import { logger } from '../../core/utils/logger.util';

// Composable function to locate tenant profile by id or direct identity slug
export const findTenantByIdOrSlug = async (identifier: string) => {
  logger.info(`Database lookup triggered for Tenant identifier: ${identifier}`);

  const result = await db
    .select()
    .from(tenants)
    .where(or(eq(tenants.id, identifier), eq(tenants.slug, identifier)))
    .limit(1);

  return result[0] || null;
};

// Pure function executing multi-tenant company generation mapping
export const createTenantWorkspace = async (name: string, slug: string) => {
  logger.info(`Database entry transaction layer initialized for slug: ${slug}`);

  const existingTenant = await findTenantByIdOrSlug(slug);
  if (existingTenant) {
    throw new Error('TENANT_DUPLICATE_SLUG');
  }

  const newRecords = await db.insert(tenants).values({ name, slug }).returning();
  return newRecords[0];
};

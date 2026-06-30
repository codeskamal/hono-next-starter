// 1. Roles aur Resources ke strictly typed definitions
export type Role = "owner" | "admin" | "member";
export type Resource = "projects" | "billing" | "settings";
export type Action = "create" | "read" | "update" | "delete";

// 2. Kaunsa role kya kar sakta hai, uski central matrix (Rules Engine)
const RBAC_RULES: Record<Role, Partial<Record<Resource, Action[]>>> = {
  owner: {
    projects: ["create", "read", "update", "delete"],
    billing: ["create", "read", "update", "delete"],
    settings: ["create", "read", "update", "delete"],
  },
  admin: {
    projects: ["create", "read", "update", "delete"],
    billing: ["read"],
    settings: ["read", "update"],
  },
  member: {
    projects: ["create", "read", "update"],
    billing: [],
    settings: [],
  },
};

// 3. Central helper function jo pure application (frontend + backend) mein check karega
export function hasPermission(
  role: Role,
  resource: Resource,
  action: Action,
): boolean {
  const permissions = RBAC_RULES[role]?.[resource];
  if (!permissions) return false;
  return permissions.includes(action);
}

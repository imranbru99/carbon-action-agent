export const PERMISSIONS = [
  {
    key: "entries.read.own",
    name: "Read own entries",
    description: "View the signed-in person's car, flight, meal, and power log.",
  },
  {
    key: "entries.write.own",
    name: "Edit own entries",
    description: "Add, update, and remove the signed-in person's activity log.",
  },
  {
    key: "entries.read.all",
    name: "Read every household",
    description: "View entries and stored week cuts for every person on this install.",
  },
  {
    key: "entries.write.all",
    name: "Edit every household",
    description: "Add, update, and remove entries for any person.",
  },
  {
    key: "factors.write",
    name: "Edit factors",
    description: "Change the integer grams per unit stored for each activity.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names, contact details, and roles.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its log. Admins only. The staff role cannot hold this.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. The staff role cannot hold this.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the CARBON_WEEK queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due CARBON_WEEK jobs and queue a week.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the actionsEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.entries",
    name: "Export every household",
    description: "Download a CSV of every person's entries.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["entries.read.own", "entries.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function permissionsForRole(roleName: string, keys: string[]) {
  if (roleName === "STAFF") {
    return keys.filter((key) => !STAFF_EXCLUDED.includes(key as PermissionKey));
  }
  return keys;
}

export function adminKeepsLocks(keys: string[]) {
  return STAFF_EXCLUDED.every((key) => keys.includes(key));
}

import * as z from "zod";

export const _RoleModel = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
});

export const _AddRoleForm = z.object({
  name: z.string().min(1, { message: "Required" }),
  description: z.string().optional(),
  routes: z.array(z.string()),
});

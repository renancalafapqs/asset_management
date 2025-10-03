import * as z from "zod";

export const _AddDepartmentForm = z.object({
  cc: z.string(),
  initials: z.string(),
  name: z.string(),
});


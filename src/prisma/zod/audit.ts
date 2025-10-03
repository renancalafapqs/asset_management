import * as z from "zod"

export const _AuditModel = z.object({
  id: z.string(),
  model: z.string(),
  method: z.string(),
  before: z.string().nullish(),
  after: z.string(),
  updatedById: z.string(),
  updatedAt: z.date(),
})

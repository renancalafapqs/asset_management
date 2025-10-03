import * as z from "zod"

export const _ParameterModel = z.object({
  id: z.string(),
  name: z.string(),
  value: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
})

import * as z from "zod"
import { ABDEnum } from "@prisma/client"

export const _MaintenanceModel = z.object({
  id: z.string(),
  status: z.nativeEnum(ABDEnum),
  reason: z.string(),
  startDate: z.date(),
  endDate: z.date().nullish(),
  assetId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
})

import * as z from "zod";

export const _ContractItemModel = z.object({
  id: z.string(),
  status: z.enum(["ACTIVE", "BLOCKED", "DISABLED"]),
  description: z.string(),
  icon: z.string(),
  rv: z.number(),
  contractItemTypeId: z.string(),
  contractId: z.string(),
  gracePeriod: z.boolean(),
  discount: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
});

export const _AddContractItemForm = z.object({
  description: z.string(),
  icon: z.string(),
  rv: z.coerce.number(),
  contractItemTypeId: z.string(),
  contractId: z.string(),
  gracePeriod: z.boolean(),
  discount: z.boolean(),
});

export const ContractItemTypeModel = z.object({
  name: z.string(),
});

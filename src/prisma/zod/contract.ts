import * as z from "zod";
import { ABDEnum } from "@prisma/client";
import { existIdentifier } from "@/actions/contract";


export const _ContractModel = z.object({
  id: z.string(),
  status: z.nativeEnum(ABDEnum),
  identifier: z.string(),
  company: z.string(),
  telephone: z.string(),
  startDate: z.date(),
  endDate: z.date().nullish(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
});

export const _AddContractForm = z.object({
  identifier: z
    .string()
    .min(4, {
      message: "Identifier is required",
    })
    .refine(async (value) => {
      const exist = await existIdentifier(value);
      exist ? false : true;
      return !exist;
    }, "Identifier exists, try other"),
  company: z.string(),
  telephone: z.string(),
  calcMemId: z.string(),
  startDate: z.date(),
  endDate: z.date(),
});


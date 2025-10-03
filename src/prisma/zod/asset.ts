import * as z from "zod";
import { AssetStatus } from "@prisma/client";

import { existIdentifier, existSerialNumber } from "@/actions/asset";

const childrenSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.string(),
  disabled: z.boolean().optional(),
});

export const _AssetModel = z.object({
  id: z.string(),
  status: z.nativeEnum(AssetStatus),
  identifier: z.string(),
  serialnumber: z.string(),
  assetModelId: z.string(),
  registeredIn: z.date(),
  returnedIn: z.date().optional(),
  firstLoanIn: z.date().nullish(),
  details: z.string().nullish(),
  parentId: z.string().nullish(),
  childrens: z.array(childrenSchema).nullish(),
  contractId: z.string(),
  contractItemId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
});

export const _AddAssetForm = z.object({
  identifier: z
    .string()
    .min(4, {
      message: "Identifier is required",
    })
    .refine(async (value) => {
      const exist = await existIdentifier(value);
      return !exist;
    }, "Identifier exists, try other"),
  serialnumber: z
    .string()
    .optional()
    .refine(async (value) => {
      if (!value) return true;
      const exist = await existSerialNumber(value);
      return !exist;
    }, "Serial Number exists, try other"),
  contractId: z.string().min(1, {
    message: "Contract is required",
  }),
  contractItemId: z.string().min(1, {
    message: "Contract Item is required",
  }),
  assetModelId: z.string().min(1, {
    message: "Asset Model is required",
  }),
  registeredIn: z.date(),
  details: z.string().optional(),
  parentId: z.string().nullish(),
  childrens: z.array(childrenSchema).optional(),
});

export const _EditAssetForm = z.object({
  parentId: z.string().nullish(),
  childrens: z.array(childrenSchema).nullish(),
  details: z.string().optional(),
});

export const _DeleteAssetForm = z.object({
  returnedIn: z.date(),
});

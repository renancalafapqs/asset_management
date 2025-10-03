import * as z from "zod";

export const AddAssetModelForm = z.object({
  brand: z
    .string({
      required_error: "Brand is required",
    })
    .min(2, "Brand is required"),
  model: z
    .string({
      required_error: "Model is required",
    })
    .min(2, "Model is required"),
  image: z.string().optional(),
  contractItemId: z
    .string({
      required_error: "Contract Item is required",
    })
    .min(1, "Contract Item is required"),
  contractId: z.string({
    required_error: "Contract is required",
  })
});

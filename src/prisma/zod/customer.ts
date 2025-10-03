import * as z from "zod";

export const _AddCustomerForm = z.object({
  email: z.string(),
  company: z.string(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
});


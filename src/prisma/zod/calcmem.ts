import * as z from "zod";

const progDiscountSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const _AddCalcMemForm = z.object({
  name: z.string().min(1, {
    message: "Name is required",
  }),
  gracePeriod: z.boolean(),
  graceDaysPeriod: z.coerce.number().optional(),
  discount: z.boolean(),
  closingDay: z.coerce.number(),
  managementPercent: z.coerce.number(),
  adjustment: z.coerce.number(),
  progDiscounts: z.array(progDiscountSchema).optional(),
});

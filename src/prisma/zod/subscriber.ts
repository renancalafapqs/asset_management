import * as z from "zod";
import { existEmail } from "@/actions/subscriber";

export const _AddSubscriberForm = z.object({
  name: z.string(),
  email: z.string().refine(async (value) => {
    if (!value) return true;
    const exist = await existEmail(value);
    return !exist;
  }, "Email exists, try other"),
  image: z.string().optional(),
  office: z.string().optional(),
  customerId: z.string().optional(),
  providerId: z.string().optional(),
});

export const _UpdateSubscriberForm = z.object({
  name: z.string(),
  providerId: z.string().optional(),
  email: z.string().refine(async (value) => {
    if (!value) return true;
    const exist = await existEmail(value);
    return !exist;
  }, "Email exists, try other"),
  image: z.string().nullish(),
  office: z.string().nullish(),
  customerId: z.string(),
});

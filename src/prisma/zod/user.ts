import * as z from "zod";
import { ABDEnum } from "@prisma/client";
import { existEmail } from "@/actions/user";

const roleSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const _UserModel = z.object({
  id: z.string(),
  status: z.nativeEnum(ABDEnum),
  name: z.string(),
  username: z.string().nullish(),
  email: z.string(),
  image: z.string().nullish(),
  office: z.string().nullish(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
});

export const _AddUserForm = z.object({
  name: z.string(),
  email: z.string().refine(async (value) => {
    if (!value) return true;
    const exist = await existEmail(value);
    return !exist;
  }, "Email exists, try other"),
  roles: z.array(roleSchema),
});


export const _LoginForm = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});
"use server";

import prisma from "@/prisma/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { _AddUserForm } from "@/prisma/zod";
import type { UserStatus } from "@prisma/client";
import { signIn } from "@/auth";
import nodemailer from "nodemailer";
import { InviteUserTemplate } from "@/components/email/invite-user";
import { render } from "@react-email/render";

const transporter = nodemailer.createTransport({
  host: "smtp.office365.com",
  port: 587,
  secure: false, // STARTTLS
  auth: {
    user: "intranet@alpekpolyester.com", // Seu e-mail
    pass: "uTP56C!vvJN2VHIf", // Sua senha
  },
  tls: {
    rejectUnauthorized: true
  }
});

export const existEmail = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });
  return user;
};

export const addRecord = async (values: z.infer<typeof _AddUserForm>) => {
  const validatedFields = await _AddUserForm.safeParseAsync(values);

  if (!validatedFields.success) return { success: false };

  const user = await prisma.user.create({
    data: {
      name: validatedFields.data.name,
      email: validatedFields.data.email,
      status: "ACTIVE",
      roles: {
        connect: validatedFields.data.roles.map((role) => ({ id: role.value })),
      },
    },
  });

  if (!user) return { success: false };

  await transporter.verify();

  const info = await transporter.sendMail({
    from: "Assets Management <intranet@alpekpolyester.com>",
    to: user.email,
    subject: "[Assets Management] Convite",
    html: render(InviteUserTemplate({ name: user.name, email: user.email })),
  });

  revalidatePath("/admin/acl/users");

  if (info.accepted.length > 0) {
    return {
      success:
        "O convite foi enviado com sucesso para o e-mail do novo usuário.",
    };
  } else {
    return {
      error: "Erro ao enviar o convite para o e-mail do novo usuário.",
    };
  }
};

export const toggleStatus = async (value: string, newStatus: UserStatus) => {
  const unique = await prisma.user.update({
    where: {
      id: value,
    },
    data: {
      status: newStatus,
      updatedAt: new Date(),
    },
  });

  if (!unique) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro do usuário.",
    };
  } else {
    revalidatePath("admin/db/subscribers");
    const stringStatus = newStatus === "BLOCKED" ? "bloqueado" : "desbloqueado";
    return {
      success: `Usuário ${stringStatus} com sucesso`,
    };
  }
};

export const authenticate = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  return await signIn("credentials", {
    email: email,
    password: password,
    redirectTo: "/admin",
  });
};

export const getRolesByEmail = async (email: string | undefined | null) => {
  try {
    if (!email) return null;
    const roles = await prisma.user.findUnique({
      where: {
        email: email,
      },
      select: {
        roles: true,
      },
    });

    return roles;
  } catch (e) {
    return null;
  }
};

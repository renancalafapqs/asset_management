"use server"

import prisma from "@/prisma/db";
import { z } from "zod";
import { revalidatePath } from 'next/cache'
import { _AddUserForm } from "@/prisma/zod";
import { resend } from "@/lib";
import { InviteUserTemplate } from "@/components/email/invite-user";
import { cache } from "react";
import type { UserColumns } from "@/prisma/types";
import type { UserStatus } from "@prisma/client";


export const existEmail = async (email: string) => {
    const user = await prisma.user.findUnique({
        where: {
            email
        }
    })
    return user
}

export const getAll = cache(async (): Promise<UserColumns[]> => {
    try {
        const all = await prisma.user.findMany({
            select: {
                id: true,
                status: true,
                name: true,
                email: true,
                emailVerified: true,
                createdAt: true,
                updatedAt: true,
                roles: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });
        return all;
    } catch (error) {
        return [];
    }
})

export const addRecord = async (values: z.infer<typeof _AddUserForm>) => {
    const validatedFields = await _AddUserForm.safeParseAsync(values)

    if (!validatedFields.success) return { success: false }

    const user = await prisma.user.create({
        data: {
            name: validatedFields.data.name,
            email: validatedFields.data.email,
            status: "ACTIVE",
            roles: {
                connect: validatedFields.data.roles.map(role => ({ id: role.value }))
            }
        }
    })

    if (!user) return { success: false }

    const invite = await inviteUser(user.id)

    if (!invite) return { success: false }

    revalidatePath("/admin/acl/users")
    return { success: true }
};


export const inviteUser = async (id: string) => {
    // const session = await auth();
    // if (!session?.user) return false;

    const user = await prisma.user.findUnique({
        where: {
            id
        }
    })

    if (!user) return false;


    const application_name = process.env.APPLICATION_NAME ?? "";
    let to: string[] = [];

    if (process.env.NODE_ENV === "development") {
        if (!process.env.EMAIL_TEST) return false;
        to = process.env.EMAIL_TEST.split(";");
    } else {
        to.push(user.email);
    }

    try {
        const email = await resend.emails.send({
            from: "Assets Management <onboarding@resend.dev>",
            to,
            subject: `Bem-vindo(a) ao ${application_name}`,
            react: InviteUserTemplate({
                name: user.name,
                email: user.email,
            }) as React.ReactElement,
        });


        return email.data?.id
    } catch (error) {
        return Response.json({ error });
    }
}


export const toggleStatus = async (value: string, newStatus: UserStatus) => {
    const unique = await prisma.user.update({
      where: {
        id: value
      },
      data: {
        status: newStatus,
        updatedAt: new Date()
  
      }
    })
  
    if (!unique) {
      return {
        error: 'Ocorreu um erro ao realizar o cadastro do usuário.',
      }
    } else {
      revalidatePath('admin/db/subscribers')
      const stringStatus = (newStatus === 'BLOCKED') ? 'bloqueado' : 'desbloqueado';
      return {
        success: `Usuário ${stringStatus} com sucesso`
      }
    }
  }
  

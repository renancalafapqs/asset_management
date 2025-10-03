"use server"

import prisma from "@/prisma/db";
import { z } from "zod";
import { revalidatePath } from 'next/cache'
import { _AddRoleForm } from "@/prisma/zod";

export const addRecord = async (values: z.infer<typeof _AddRoleForm>) => {
    const validateFields = _AddRoleForm.safeParse(values);

    if (!validateFields.success) {
        return {
            error: 'Ocorreu um erro ao realizar o cadastro',
        };
    }


    const record = await prisma.role.create({
        data: {
            name: validateFields.data.name,
            description: validateFields.data.description,
            routes: JSON.stringify(validateFields.data.routes),
            createdAt: new Date(),
            updatedAt: new Date(),
        }
    })

    if (!record) {
        return {
            error: 'Ocorreu um erro ao realizar o cadastro',
        };
    } else {
        revalidatePath('/admin/acl/roles')
        return {
            success: 'Cadastro realizado com sucesso',
        };
    }
};
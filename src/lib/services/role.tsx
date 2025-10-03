"use server"

import prisma from "@/prisma/db";
import { z } from "zod";
import { revalidatePath } from 'next/cache'
import { type Option } from "@/components/ui/multiple-selector";
import { _AddRoleForm } from "@/prisma/zod";

export const getAll = async () => {
    const records = await prisma.role.findMany()
    return records
}

export const getAllPartialInfo = async (): Promise<Option[]> => {
    const roles = await prisma.role.findMany({
        select: {
            id: true,
            name: true
        }
    })

    return roles.map(role => ({
        value: role.id,
        label: role.name
    }))
}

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
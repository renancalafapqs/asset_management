"use server"

import { cache } from "react";
import prisma from "@/prisma/db";
import { ABDEnum, Department } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { _AddDepartmentForm } from "@/prisma/zod";
import { z } from "zod";
import type { Option } from "@/components/ui/multiple-selector";

export const getAll = cache(async (status?: ABDEnum): Promise<Department[]> => {
  try {
    const departments = await prisma.department.findMany({
      where: {
        status: status
      }
    });
    return departments;
  } catch (error) {
    return [];
  }
})

export const getAllPartialInfo = cache(async (status?: ABDEnum): Promise<Option[]> => {
  try {
    const departments = await prisma.department.findMany({
      select: {
          id: true,
          cc: true,
          initials: true,
		  name: true,
        },
	  where: {
        status: status
      }
    });

    const options = departments.map((department) => {
      return {
        value: department.id,
        label: `${department.initials} - ${department.name} - ${department.cc}`,
        disabled: false,
      }
    })

    return options;
  } catch (error) {
    return [];
  }
})



export const toggleStatus = async (value: string, newStatus: ABDEnum) => {
  const department = await prisma.department.update({
    where: {
      id: value
    },
    data: {
      status: newStatus,
      updatedAt: new Date()
    }
  })

  if (!department) {
    return {
      error: 'Ocorreu um erro ao realizar a definição do status do departamento',
    }
  } else {
    revalidatePath('admin/db/departments')
    const stringStatus = (newStatus === 'BLOCKED') ? 'bloqueado' : 'desbloqueado';
    return {
      success: `Departamento ${stringStatus} com sucesso`
    }
  }
}



export const addRecord = async (values: z.infer<typeof _AddDepartmentForm>) => {
  const validateFields = _AddDepartmentForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: 'Ocorreu um erro ao realizar o cadastro',
    };
  }

  const newRecord = await prisma.department.create({
    data: {
      status: "ACTIVE",
      name: validateFields.data.name,
      cc: validateFields.data.cc,
      initials: validateFields.data.initials,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  })

  if (!newRecord) {
    return {
      error: 'Ocorreu um erro ao realizar o cadastro',
    };
  } else {
    revalidatePath('/admin/db/departments')
    return {
      success: 'Cadastro realizado com sucesso',
    };
  }
}


export const getAllActiveDepartments = cache(async (): Promise<Option[]> => {
  try {
    const departments = await prisma.department.findMany({
      select: {
          id: true,
          cc: true,
          initials: true,
		  name: true,
        },
      where: {
        status: "ACTIVE"
      },
    });

    const options = departments.map((department) => {
      return {
        value: department.id,
        label: `${department.initials} - ${department.name} - ${department.cc}`,
        disabled: false,
      };
    });

    return options;
  } catch (error) {
    console.error("Ocorreu um erro:", error);
    return [];
  }
});

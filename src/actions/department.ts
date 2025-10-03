"use server";

import prisma from "@/prisma/db";
import type { ABDEnum } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { _AddDepartmentForm } from "@/prisma/zod";
import { z } from "zod";

export const toggleStatus = async (value: string, newStatus: ABDEnum) => {
  const department = await prisma.department.update({
    where: {
      id: value,
    },
    data: {
      status: newStatus,
      updatedAt: new Date(),
    },
  });

  if (!department) {
    return {
      error: "Ocorreu um erro ao realizar o departamento",
    };
  } else {
    revalidatePath("admin/db/departments");
    const stringStatus = newStatus === "BLOCKED" ? "bloqueado" : "desbloqueado";
    return {
      success: `Departamento ${stringStatus} com sucesso`,
    };
  }
};

export const addRecord = async (values: z.infer<typeof _AddDepartmentForm>) => {
  const validateFields = _AddDepartmentForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const newRecord = await prisma.department.create({
    data: {
      status: "ACTIVE",
      name: validateFields.data.name,
      cc: validateFields.data.cc,
      initials: validateFields.data.initials,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  if (!newRecord) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/departments");
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const searchTerms = async (term: string) => {
  try {
    const departments = await prisma.department.findMany({
      where: {
        OR: [
          {
            name: {
              contains: term
            },
          },
          {
            cc: {
              contains: term
            },
          },
          {
            initials: {
              contains: term
            },
          },
        ],
      },
      take: 10,
    });

    return departments.map((department) => ({
      value: department.id,
      label:
        "[" +
        department.initials +
        "] " +
        department.name +
        " - " +
        department.cc
    }));
  } catch (error) {
    console.error("Error searching terms:", error);
    return [];
  }
};

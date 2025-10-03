"use server"

import prisma from "@/prisma/db";
import type { ABDEnum } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { _AddCalcMemForm } from "@/prisma/zod";
import { z } from "zod";

export const toggleStatus = async (value: string, newStatus: ABDEnum) => {
  const calcMem = await prisma.calcMem.update({
    where: {
      id: value
    },
    data: {
      status: newStatus,
      updatedAt: new Date()
    }
  })

  if (!calcMem) {
    return {
      error: 'Ocorreu um erro ao realizar o item de contrato',
    }
  } else {
    revalidatePath('admin/db/calc-med')
    const stringStatus = (newStatus === 'BLOCKED') ? 'bloqueado' : 'desbloqueado';
    return {
      success: `Cálculo de Medição ${stringStatus} com sucesso`
    }
  }
}

export const addRecord = async (values: z.infer<typeof _AddCalcMemForm>) => {
  const validateFields = _AddCalcMemForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: 'Ocorreu um erro ao realizar o cadastro',
    };
  }

  const newCalcMem = await prisma.calcMem.create({
    data: {
      status: "ACTIVE",
      name: validateFields.data.name,
      graceDaysPeriod: validateFields.data.graceDaysPeriod ?? 0,
      gracePeriod: validateFields.data.gracePeriod,
      discount: validateFields.data.discount,
      progDiscount: {
        create: validateFields.data.progDiscounts?.map(x => ({ progDiscountId: x.value, assignedAt: new Date() }))
      },
      adjustment: validateFields.data.adjustment,
      managementPercent: validateFields.data.managementPercent,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  })

  if (!newCalcMem) {
    return {
      error: 'Ocorreu um erro ao realizar o cadastro',
    };
  } else {
    revalidatePath('/admin/db/calc-med')
    return {
      success: 'Cadastro realizado com sucesso',
    };
  }
}

export const updateRecord = async (id: string, values: z.infer<typeof _AddCalcMemForm>) => {
  const validateFields = _AddCalcMemForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: 'Ocorreu um erro ao realizar a atualização',
    };
  }

  const updatedCalcMem = await prisma.calcMem.update({
    where: {
      id,
    },
    data: {
      status: "ACTIVE",
      name: validateFields.data.name,
      graceDaysPeriod: validateFields.data.graceDaysPeriod ?? 0,
      gracePeriod: validateFields.data.gracePeriod,
      discount: validateFields.data.discount,
      progDiscount: {
        create: validateFields.data.progDiscounts?.map(x => ({ progDiscountId: x.value, assignedAt: new Date() }))
      },
      adjustment: validateFields.data.adjustment,
      managementPercent: validateFields.data.managementPercent,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  })

  if (!updatedCalcMem) {
    return {
      error: 'Ocorreu um erro ao realizar a atualização',
    };
  } else {
    revalidatePath('/admin/db/calc-med')
    return {
      success: 'Atualização realizada com sucesso',
    };
  }
}

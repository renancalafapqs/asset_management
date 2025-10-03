"use server";

import prisma from "@/prisma/db";
import type { ABDEnum } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { _AddContractForm } from "@/prisma/zod";
import { z } from "zod";

export const toggleStatus = async (value: string, newStatus: ABDEnum) => {
  const contract = await prisma.contract.update({
    where: {
      id: value,
    },
    data: {
      status: newStatus,
      updatedAt: new Date(),
    },
  });

  if (!contract) {
    return {
      error: "Ocorreu um erro ao realizar o item de contrato",
    };
  } else {
    revalidatePath("admin/db/contracts");
    const stringStatus = newStatus === "BLOCKED" ? "bloqueado" : "desbloqueado";
    return {
      success: `Contrato ${stringStatus} com sucesso`,
    };
  }
};

export const addRecord = async (values: z.infer<typeof _AddContractForm>) => {
  const validateFields = await _AddContractForm.safeParseAsync(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const newContract = await prisma.contract.create({
    data: {
      status: "ACTIVE",
      identifier: validateFields.data.identifier,
      company: validateFields.data.company,
      telephone: validateFields.data.telephone,
      startDate: validateFields.data.startDate,
      endDate: validateFields.data.endDate,
      calcMem: { connect: { id: validateFields.data.calcMemId } },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  if (!newContract) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/contracts");
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const existIdentifier = async (identifier: string) => {
  const contract = await prisma.contract.findFirst({
    where: {
      identifier: identifier,
    },
  });

  if (contract) return true;
  return false;
};

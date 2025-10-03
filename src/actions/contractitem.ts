"use server";

import prisma from "@/prisma/db";
import { _AddContractItemForm } from "@/prisma/zod";
import type { ABDEnum } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { type Option } from "@/components/ui/multiple-selector";

export const toggleStatus = async (value: string, newStatus: ABDEnum) => {
  const contractItem = await prisma.contractItem.update({
    where: {
      id: value,
    },
    data: {
      status: newStatus,
      updatedAt: new Date(),
    },
  });

  if (!contractItem) {
    return {
      error: "Ocorreu um erro ao realizar o item de contrato",
    };
  } else {
    revalidatePath("admin/db/contractitems");
    const stringStatus = newStatus === "BLOCKED" ? "bloqueado" : "desbloqueado";
    return {
      success: `Item de contrato ${stringStatus} com sucesso`,
    };
  }
};

export const addRecord = async (
  values: z.infer<typeof _AddContractItemForm>
) => {
  const validateFields = _AddContractItemForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const newContractItem = await prisma.contractItem.create({
    data: {
      status: "ACTIVE",
      contractId: validateFields.data.contractId,
      contractItemTypeId: validateFields.data.contractItemTypeId,
      rv: validateFields.data.rv,
      description: validateFields.data.description,
      icon: validateFields.data.icon,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  if (!newContractItem) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/contractitems");
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const getAllContractItemsByContract = async (
  contractId: string
): Promise<Option[]> => {
  try {
    const contractItems = await prisma.contractItem.findMany({
      select: {
        id: true,
        description: true,
        icon: true,
        gracePeriod: true,
        discount: true,
      },
      where: {
        contractId,
        status: "ACTIVE",
      },
    });

    if (!contractItems) return [];

    const options = contractItems.map((contractItem) => {
      return {
        value: contractItem.id,
        label: contractItem.description,
        disabled: false,
      };
    });

    return options;
  } catch (error) {
    console.log(error);
    return [];
  }
};

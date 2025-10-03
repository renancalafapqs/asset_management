"use server";

import prisma from "@/prisma/db";
import { AddAssetModelForm } from "@/prisma/zod";
import { z } from "zod";

export const addRecord = async (values: z.infer<typeof AddAssetModelForm>) => {
  const validateFields = AddAssetModelForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const newAssetModel = await prisma.assetModel.create({
    data: {
      brand: validateFields.data.brand,
      model: validateFields.data.model,
      contractItemId: validateFields.data.contractItemId,
      image: validateFields.data.image,
    },
  });

  if (!newAssetModel) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const getAllAssetModelByContractItem = async (id: string) => {
  try {
    const assetModels = await prisma.assetModel.findMany({
      select: {
        id: true,
        brand: true,
        model: true,
      },
      where: {
        contractItemId: id,
      },
    });

    const options = assetModels.map(
      (assetModel: { id: string; brand: string; model: string }) => {
        return {
          label: `${assetModel.brand} ${assetModel.model}`,
          value: assetModel.id,
          disabled: false,
        };
      }
    );

    return options;
  } catch (error) {
    return [];
  }
};

"use server";

import prisma from "@/prisma/db";
import {
  _AddAssetForm,
  _AssetModel,
  _DeleteAssetForm,
  _EditAssetForm,
} from "@/prisma/zod";
import { revalidatePath } from "next/cache";
import z from "zod/lib";

export const addRecord = async (values: z.infer<typeof _AddAssetForm>) => {
  const validateFields = await _AddAssetForm.safeParseAsync(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const assetData: any = {
    identifier: validateFields.data.identifier,
    serialnumber: validateFields.data.serialnumber ?? "",
    registeredIn: validateFields.data.registeredIn,
    returnedIn: null,
    firstLoanIn: null,
    details: validateFields.data.details,
    contractId: validateFields.data.contractId,
    contractItemId: validateFields.data.contractItemId,
    assetModelId: validateFields.data.assetModelId,
    children: {
      connect: validateFields.data?.childrens?.map((child: any) => ({
        id: child.id,
      })),
    },
    status: "ACTIVE",
  };

  if (validateFields.data.parentId) {
    assetData.parentId = validateFields.data.parentId;
  }

  const record = await prisma.asset.create({
    data: assetData,
  });

  if (!record) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/assets");
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const delRecord = async (
  id: string,
  values: z.infer<typeof _AssetModel>
) => {
  const validateFields = _DeleteAssetForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar a atualização",
    };
  }

  const record = await prisma.asset.update({
    where: {
      id: id,
      status: "ACTIVE",
    },
    data: {
      status: "DISABLED",
      returnedIn: validateFields.data.returnedIn,
      updatedAt: new Date(),
    },
  });

  if (!record) {
    return {
      error: "Ocorreu um erro ao realizar a desativação",
    };
  } else {
    revalidatePath("/admin/db/assets");
    return {
      success: "Desativação realizada com sucesso",
    };
  }
};

export const updRecord = async (
  id: string,
  values: z.infer<typeof _AssetModel>
) => {
  const validateFields = _EditAssetForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar a atualização",
    };
  }

  const dataToUpdate: any = {
    details: validateFields.data.details,
  };

  if (validateFields.data.childrens) {
    dataToUpdate.children = {
      set: validateFields.data?.childrens?.map((child) => ({ id: child.id })),
    };
  }

  if (validateFields.data.parentId) {
    dataToUpdate.parent = {
      connect: { id: validateFields.data.parentId },
    };
  } else {
    dataToUpdate.parent = {
      disconnect: true,
    };
  }

  const record = await prisma.asset.update({
    where: {
      id: id,
    },
    data: dataToUpdate,
  });

  if (!record) {
    return {
      error: "Ocorreu um erro ao atualizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/assets");
    return {
      success: "Atualização realizada com sucesso",
    };
  }
};

export const existIdentifier = async (identifier: string) => {
  const asset = await prisma.asset.findFirst({
    where: {
      identifier,
    },
  });
  if (asset) return true;
  return false;
};

export const existSerialNumber = async (serialnumber: string) => {
  const asset = await prisma.asset.findFirst({
    where: {
      serialnumber,
    },
  });

  if (asset) return true;
  return false;
};

export const searchTerms = async (term: string, contractId: string) => {
  try {
    const assets = await prisma.asset.findMany({
      select: {
        id: true,
        identifier: true,
        serialnumber: true,
        parentId: true,
        assetModel: {
          select: {
            id: true,
            brand: true,
            model: true,
          },
        },
        contractItem: {
          select: {
            id: true,
            icon: true,
            description: true,
            rv: true,
          },
        },
        contract: {
          select: {
            id: true,
            identifier: true,
            company: true,
            calcMem: {
              select: {
                managementPercent: true,
                adjustment: true,
              },
            },
          },
        }
      },
      where: {
        OR: [
          {
            identifier: {
              contains: term,
            },
          },
          {
            serialnumber: {
              contains: term,
            },
          },
        ],
        AND: [
          {
            status: "ACTIVE",
            contractId,
          },
        ],
      },
      take: 10,
    });

    return assets;
  } catch (error) {
    console.error("Error searching terms:", error);
    return [];
  }
};

export const getAllAssetsByContractOnlyStock = async (
  contractId: string,
  id?: string
) => {
  try {
    const assets = await prisma.asset.findMany({
      select: {
        id: true,
        identifier: true,
        serialnumber: true,
        parentId: true,
        assetModel: {
          select: {
            id: true,
            brand: true,
            model: true,
          },
        },
        contractItem: {
          select: {
            id: true,
            icon: true,
            description: true,
            rv: true,
          },
        },
        contract: {
          select: {
            id: true,
            identifier: true,
            company: true,
            calcMem: {
              select: {
                managementPercent: true,
                adjustment: true,
              },
            },
          },
        }
      },
      where: {
        contractId: contractId,
        status: "ACTIVE",
        NOT: {
          id: id,
        },
      },
    });

    return assets;
  } catch (error) {
    console.log(error);
    return [];
  }
};

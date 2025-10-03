import prisma from "@/prisma/db";

import type {
  AssetColumns,
  AssetEdit,
  AssetRelationship,
  AssetSelect,
  AssetView,
} from "@/prisma/types";
import { cache } from "react";
import type { AssetStatus } from "@prisma/client";

export const getAll = cache(
  async (status?: AssetStatus): Promise<AssetColumns[]> => {
    try {
      let assets = await prisma.asset.findMany({
        include: {
          assetModel: {
            select: {
              brand: true,
              model: true,
            },
          },
          contractItem: {
            select: {
              description: true,
            },
          },
          contract: {
            select: {
              identifier: true,
              company: true,
            },
          },
          children: {
            select: {
              id: true,
            },
          },
          parent: {
            select: {
              id: true,
            },
          },
        },
        where: {
          status: status,
        },
      });

      const formattedAssets: AssetColumns[] = assets.map((asset) => ({
        ...asset,
        children: asset.children.map((child) => {
          return child.id;
        }),
        parent: asset.parent?.id,
      }));

      return formattedAssets;
    } catch (error) {
      console.error("Ocorreu um erro:", error);
      return [];
    }
  }
);

export const getChildrensById = async (
  id: string
): Promise<AssetRelationship[]> => {
  try {
    let childrens = await prisma.asset.findMany({
      select: {
        id: true,
        identifier: true,
        serialnumber: true,
      },
      where: {
        parentId: id,
      },
    });

    return childrens.map((child) => {
      return {
        id: child.id,
        identifier: child.identifier,
        serialnumber: child.serialnumber,
        type: "Child",
      };
    });
  } catch (error) {
    return [];
  }
};

export const getParentById = async (
  id: string
): Promise<AssetRelationship | null> => {
  try {
    const parent = await prisma.asset.findUnique({
      select: {
        id: true,
        identifier: true,
        serialnumber: true,
      },
      where: {
        id: id,
      },
    });

    if (!parent) return null;

    return {
      id: parent.id,
      identifier: parent?.identifier,
      serialnumber: parent?.serialnumber,
      type: "Parent",
    };
  } catch (error) {
    return null;
  }
};

export const getAssetBySerialNumber = async (
  serialnumber: string | undefined
) => {
  try {
    if (!serialnumber) return null;
    const asset = await prisma.asset.findFirst({
      where: {
        serialnumber: serialnumber,
      },
    });

    return asset;
  } catch (error) {
    return null;
  }
};

export const getAssetById = async (
  value: string
): Promise<AssetView | null> => {
  try {
    const asset = await prisma.asset.findUnique({
      include: {
        contract: true,
        contractItem: true,
        assetModel: true,
      },
      where: {
        id: value,
      },
    });

    if (!asset) return null;

    return asset;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const editAssetById = async (
  value: string
): Promise<AssetEdit | null> => {
  try {
    const record = await prisma.asset.findUnique({
      include: {
        contract: true,
        contractItem: true,
        assetModel: true,
        children: true,
        parent: true,
      },
      where: {
        id: value,
      },
    });

    if (!record) return null;

    return record;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const getAllAssetsByContract = async (value: string) => {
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
          },
        },
      },
      where: {
        contractId: value,
        status: "ACTIVE",
      },
    });

    return assets;
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const getAllAssetsByContractOnlyStock = async (
  contractId: string,
  id?: string
): Promise<AssetSelect[]> => {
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
        },
        contractItem: {
          select: {
            id: true,
            icon: true,
            description: true,
            rv: true,
          },
        },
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

export const getAllAssetsByContractOnlyStockWithoutParent = async (
  contractId: string
): Promise<AssetSelect[]> => {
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
        },
        contractItem: {
          select: {
            id: true,
            icon: true,
            description: true,
            rv: true,
          },
        },
      },
      where: {
        contractId: contractId,
        status: "ACTIVE",
        parentId: null,
      },
    });

    return assets;
  } catch (error) {
    console.log(error);
    return [];
  }
};

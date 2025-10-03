import prisma from "@/prisma/db";
import type { ExchangeColumns, ExchangeSelect } from "@/prisma/types";
import { cache } from "react";

export const getExchangesByAsset = async (
  assetId: string
): Promise<ExchangeSelect[]> => {
  try {
    const exchanges = await prisma.exchange.findMany({
      select: {
        id: true,
        status: true,
        loanDate: true,
        devDate: true,
        subscriber: {
          select: {
            id: true,
            name: true,
          },
        },
        department: {
          select: {
            id: true,
            initials: true,
            name: true,
            cc: true,
          },
        },
      },
      where: {
        assetId: assetId,
      },
      orderBy: {
        loanDate: "desc",
        devDate: "desc",
      },
    });

    if (!exchanges) return [];

    return exchanges;
  } catch (error) {
    return [];
  }
};

export const getAll = cache(async (): Promise<ExchangeColumns[]> => {
  try {
    let exchanges = await prisma.exchange.findMany({
      select: {
        id: true,
        status: true,
        loanDate: true,
        devDate: true,
        pausedDate: true,
        daysOff: true,
        createdAt: true,
        updatedAt: true,
        exchangeGroupId: true,
        tickets: true,
        details: true,
        critical: true,
        shared: true,
        room: {
          select: {
            name: true,
            building: {
              select: {
                name: true,
              },
            },
          },
        },
        terms: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1, // This ensures that we get the latest term
        },
        asset: {
          select: {
            identifier: true,
            serialnumber: true,
            assetModel: {
              select: {
                brand: true,
                model: true,
              },
            },
            contractItem: {
              select: {
                description: true,
                contract: {
                  select: {
                    identifier: true,
                    company: true,
                  },
                },
              },
            },
          },
        },
        subscriber: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        department: {
          select: {
            initials: true,
            name: true,
            cc: true,
          },
        },
      },
      orderBy: {
        loanDate: "desc",
      },
    });

    return exchanges;
  } catch (error) {
    console.error("Ocorreu um erro:", error);
    return [];
  }
});

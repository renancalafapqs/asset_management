import prisma from "@/prisma/db";
import type { TermPrint } from "@/prisma/types";

export const getTermPrintById = async (
  id: string
): Promise<TermPrint | null> => {
  const term = await prisma.term.findUnique({
    select: {
      id: true,
      signed: true,
      operation: true,
      signedAt: true,
      token: true,
      signedBy: {
        select: {
          name: true,
          email: true,
        },
      },
      issuer: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      subscriber: {
        select: {
          name: true,
          email: true,
        },
      },
      exchanges: {
        select: {
          id: true,
          loanDate: true,
          devDate: true,
          tickets: true,
          details: true,
          asset: {
            select: {
              identifier: true,
              serialnumber: true,
              contractItem: {
                select: {
                  description: true,
                },
              },
              assetModel: {
                select: {
                  brand: true,
                  model: true,
                },
              },
            },
          },
          department: {
            select: {
              name: true,
              initials: true,
              cc: true,
            },
          },
        },
      },
    },
    where: {
      id,
    },
  });

  return term;
};

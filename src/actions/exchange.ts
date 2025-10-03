"use server";

import prisma from "@/prisma/db";
import {
  _LoanExchangeForm,
  _GiveBackExchangeForm,
  _TransferExchangeForm,
  _ShipExchangeForm,
} from "@/prisma/zod";
import { revalidatePath } from "next/cache";
import z from "zod/lib";
import { createId } from "@paralleldrive/cuid2";
import { ExchangeCheckboxSelect } from "@/prisma/types";
import { generateToken } from "@/lib";

const performLoan = async (data: z.infer<typeof _LoanExchangeForm>) => {
  const exchangeGroupId = createId();
  let termId: string | undefined;

  await prisma.$transaction(async (tx) => {
    const term = await tx.term.create({
      data: {
        operation: "LOAN",
        token: generateToken(16),
        issuer: {
          connect: {
            id: data.issuerId,
          },
        },
        subscriber: {
          connect: {
            id: data.subscriberId,
          },
        },
      },
    });

    termId = term.id;

    for (const x of data.assets) {
      const asset = await tx.asset.findFirst({
        select: {
          id: true,
          firstLoanIn: true,
        },
        where: {
          id: x,
          status: "ACTIVE",
        },
      });

      if (!asset) throw new Error(`${x} doesn't exist`);

      const firstLoanIn = asset.firstLoanIn ?? data.loanDate;

      const exchange = await tx.exchange.create({
        data: {
          asset: {
            connect: {
              id: asset.id,
            },
          },
          subscriber: {
            connect: {
              id: data.subscriberId,
            },
          },
          department: {
            connect: {
              id: data.departmentId,
            },
          },
          contract: {
            connect: {
              id: data.contractId,
            },
          },
          room: {
            connect: {
              id: data.roomId,
            },
          },
          terms: {
            connect: {
              id: termId,
            },
          },
          ...(data.ticketId
            ? {
                tickets: {
                  create: {
                    ticket: data.ticketId,
                    type: "LOAN",
                  },
                },
              }
            : undefined),
          exchangeGroupId,
          loanDate: data.loanDate,
          daysOff: 0,
          status: "LONOTSIGNED",
          details: data.details,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      if (!exchange) throw new Error("Exchange not created");

      const updatedAsset = await tx.asset.update({
        where: {
          id: asset.id,
        },
        data: {
          status: "LOANED",
          firstLoanIn: firstLoanIn,
          updatedAt: new Date(),
        },
      });

      if (!updatedAsset) throw new Error("Asset not updated");
    }
  });

  return termId;
};

const performGiveBack = async (data: z.infer<typeof _GiveBackExchangeForm>) => {
  let termId: string | undefined;

  await prisma.$transaction(async (tx) => {
    const term = await tx.term.create({
      data: {
        operation: "RETURN",
        token: generateToken(16),
        issuer: {
          connect: {
            id: data.issuerId,
          },
        },
        subscriber: {
          connect: {
            id: data.subscriberId,
          },
        },
      },
    });

    termId = term.id;

    for (const x of data.exchanges) {
      const exchange = await tx.exchange.findUnique({
        select: {
          id: true,
          tickets: true,
          asset: {
            select: {
              id: true,
            },
          },
        },
        where: {
          id: x,
          status: "ACTIVE",
        },
      });

      if (!exchange) throw new Error(`${x} doesn't exist`);

      // Update Status Exchanges

      const updExchange = await tx.exchange.update({
        where: {
          id: x,
        },
        data: {
          devDate: data.devDate,
          details: data.details,
          status: "RTNOTSIGNED",
          ...(data.ticketId
            ? {
                tickets: {
                  create: {
                    ticket: data.ticketId,
                    type: "RETURN",
                  },
                },
              }
            : undefined),
          updatedAt: new Date(),
          terms: {
            connect: {
              id: term.id,
            },
          },
        },
      });

      if (!updExchange) throw new Error("Exchange not updated");

      const updatedAsset = await tx.asset.update({
        where: {
          id: exchange.asset.id,
        },
        data: {
          status: "ACTIVE",
          updatedAt: new Date(),
        },
      });

      if (!updatedAsset) throw new Error("Asset not updated");
    }
  });

  return termId;
};

const performShipping = async (data: z.infer<typeof _ShipExchangeForm>) => {
  await prisma.$transaction(async (tx) => {
    for (const x of data.exchanges) {
      const exchange = await tx.exchange.findUnique({
        select: {
          id: true,
          asset: {
            select: {
              id: true,
            },
          },
        },
        where: {
          id: x,
          status: "ACTIVE",
        },
      });

      if (!exchange) throw new Error(`${x} doesn't exist`);

      // Update Status Exchanges

      const updExchange = await tx.exchange.update({
        where: {
          id: x,
        },
        data: {
          room: {
            connect: {
              id: data.roomId,
            },
          },
          details: data.details,
          ...(data.ticketId
            ? {
                tickets: {
                  create: {
                    ticket: data.ticketId,
                    type: "SHIPPING",
                  },
                },
              }
            : undefined),
          updatedAt: new Date(),
        },
      });

      if (!updExchange) throw new Error("Exchange not updated");
    }
  });
};

const performCancel = async (id: string) => {
  await prisma.$transaction(async (tx) => {
    const exchange = await tx.exchange.findUnique({
      select: {
        id: true,
        tickets: true,
        asset: {
          select: {
            id: true,
          },
        },
      },
      where: {
        id,
        status: {
          in: ["LONOTSIGNED", "RTNOTSIGNED"],
        },
      },
    });

    if (!exchange) throw new Error(`${id} doesn't exist`);

    // Update Status Exchanges

    const updExchange = await tx.exchange.update({
      where: {
        id,
      },
      data: {
        devDate: new Date(),
        details: "Movimentação cancelada",
        status: "FINISHED",
        updatedAt: new Date(),
      },
    });

    if (!updExchange) throw new Error("Exchange not updated");

    const updatedAsset = await tx.asset.update({
      where: {
        id: exchange.asset.id,
      },
      data: {
        status: "ACTIVE",
        updatedAt: new Date(),
      },
    });

    if (!updatedAsset) throw new Error("Asset not updated");
  });
};

export const loan = async (values: z.infer<typeof _LoanExchangeForm>) => {
  const validateFields = _LoanExchangeForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const { data } = validateFields;

  const termId = await performLoan(data);

  revalidatePath("/admin/db/operations");

  return {
    termId,
    success: "Atualização realizada com sucesso",
  };
};

export const giveBack = async (
  values: z.infer<typeof _GiveBackExchangeForm>
) => {
  const validateFields = _GiveBackExchangeForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const { data } = validateFields;

  const termId = await performGiveBack(data);

  revalidatePath("/admin/db/operations");

  return {
    termId,
    success: "Atualização realizada com sucesso",
  };
};

export const shipping = async (values: z.infer<typeof _ShipExchangeForm>) => {
  const validateFields = _ShipExchangeForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const { data } = validateFields;

  await performShipping(data);

  revalidatePath("/admin/db/operations");

  return {
    success: "Atualização realizada com sucesso",
  };
};

export const getAllExchangesBySubscriber = async (
  subscriberId: string,
  contractId: string
): Promise<ExchangeCheckboxSelect[]> => {
  const exchanges = await prisma.exchange.findMany({
    select: {
      id: true,
      loanDate: true,
      department: {
        select: {
          initials: true,
          name: true,
          cc: true,
        },
      },
      asset: {
        select: {
          serialnumber: true,
          identifier: true,
          assetModel: {
            select: {
              brand: true,
              model: true,
            },
          },
          contractItem: {
            select: {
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
          },
        },
      },
    },
    where: {
      subscriberId,
      contractId,
      status: "ACTIVE",
    },
  });

  return exchanges;
};

export const getAllExchangesByAsset = async (
  term: string
): Promise<ExchangeCheckboxSelect[]> => {
  const exchanges = await prisma.exchange.findMany({
    select: {
      id: true,
      loanDate: true,
      department: {
        select: {
          initials: true,
          name: true,
          cc: true,
        },
      },
      asset: {
        select: {
          serialnumber: true,
          identifier: true,
          assetModel: {
            select: {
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
              description: true,
              rv: true,
            },
          },
        },
      },
    },
    where: {
      OR: [
        {
          asset: {
            identifier: {
              contains: term,
            },
          },
        },
        {
          asset: {
            serialnumber: {
              contains: term,
            },
          },
        },
      ],
      AND: [
        {
          status: "ACTIVE",
        },
      ],
    },
    take: 10,
  });

  return exchanges;
};

export const cancelLoan = async (id: string) => {
  await performCancel(id);

  revalidatePath("/admin/db/operations");

  return {
    success: "Movimentação cancelada com sucesso",
  };
};

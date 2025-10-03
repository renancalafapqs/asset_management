import { cache } from "react";
import prisma from "@/prisma/db";
import type { Option } from "@/components/ui/multiple-selector";
import type { ABDEnum, Contract } from "@prisma/client";

export const getAll = cache(async (status?: ABDEnum): Promise<Contract[]> => {
  try {
    const contracts = await prisma.contract.findMany({
      where: {
        status: status,
      },
    });
    return contracts;
  } catch (error) {
    return [];
  }
});

export const getAllPartialInfo = cache(
  async (status?: ABDEnum): Promise<Option[]> => {
    try {
      const contracts = await prisma.contract.findMany({
        select: {
          id: true,
          identifier: true,
          company: true,
        },
        where: {
          status: status,
        },
      });

      const options = contracts.map((contract) => {
        return {
          value: contract.id,
          label: `${contract.identifier} - ${contract.company}`,
          disabled: false,
        };
      });

      return options;
    } catch (error) {
      return [];
    }
  }
);

export const getAllActiveContracts = cache(async (): Promise<Option[]> => {
  try {
    const contracts = await prisma.contract.findMany({
      select: {
        id: true,
        identifier: true,
        company: true,
      },
      where: {
        status: "ACTIVE",
        endDate: { gte: new Date() },
      },
    });

    const options = contracts.map((contract) => {
      return {
        value: contract.id,
        label: `${contract.identifier} - ${contract.company}`,
        disabled: false,
      };
    });

    return options;
  } catch (error) {
    console.error("Ocorreu um erro:", error);
    return [];
  }
});

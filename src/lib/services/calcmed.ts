import { cache } from "react";
import prisma from "@/prisma/db";
import type { CalcMem } from "@prisma/client";
import type { Option } from "@/components/ui/multiple-selector";

export const getAll = cache(async (): Promise<CalcMem[]> => {
  try {
    const calcMem = await prisma.calcMem.findMany();
    return calcMem;
  } catch (error) {
    return [];
  }
});

export const getAllProgDiscount = async (): Promise<Option[]> => {
  try {
    const progDiscount = await prisma.progDiscount.findMany();
    return progDiscount.map((x) => ({
      value: x.id,
      label: "Dias " + x.days + " / " + x.percent + "%",
    }));
  } catch (error) {
    return [];
  }
};

export const getAllActiveCalcMem = cache(async (): Promise<Option[]> => {
  try {
    const calcMem = await prisma.calcMem.findMany({
      select: {
        id: true,
        name: true,
      },
      where: {
        status: "ACTIVE",
      },
    });

    return calcMem.map((x) => ({ value: x.id, label: x.name }));
  } catch (error) {
    console.error("Ocorreu um erro:", error);
    return [];
  }
});


export const editCalcMemById = async (
  id: string
): Promise<CalcMem | null> => {
  try {
    const record = await prisma.calcMem.findUnique({
      where: {
        id,
      },
    });

    if (!record) return null;

    return record;
  } catch (error) {
    console.log(error);
    return null;
  }
};
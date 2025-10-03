import { cache } from "react";
import prisma from "@/prisma/db";

import type { Report } from "@prisma/client";

export const getAll = cache(async (): Promise<Report[]> => {
  try {
    const data = await prisma.report.findMany();
    return data;
  } catch (error) {
    return [];
  }
});
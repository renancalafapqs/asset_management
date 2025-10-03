"use server";

import prisma from "@/prisma/db";
import type { ABDEnum } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { _AddCustomerForm } from "@/prisma/zod";
import { z } from "zod";
import { cookies } from "next/headers";

export const setCustomerId = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: {
      id: customerId,
    },
  });

  if (!customer) return null;

  const res = cookies().set("customerId", customer.id);

  return await res.has("customerId");
};

export const getCustomerId = async () => {
  const customerId = cookies().get("customerId")?.value;

  if (!customerId) return null;

  const customer = await prisma.customer.findUnique({
    where: {
      id: customerId,
    },
  });

  if (!customer) return null;

  return customer.id;
};

export const toggleStatus = async (value: string, newStatus: ABDEnum) => {
  const unique = await prisma.customer.update({
    where: {
      id: value,
    },
    data: {
      status: newStatus,
      updatedAt: new Date(),
    },
  });

  if (!unique) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro do assinante.",
    };
  } else {
    revalidatePath("admin/db/customers");
    const stringStatus = newStatus === "BLOCKED" ? "bloqueado" : "desbloqueado";
    return {
      success: `Assinante ${stringStatus} com sucesso`,
    };
  }
};

export const addRecord = async (values: z.infer<typeof _AddCustomerForm>) => {
  const validateFields = await _AddCustomerForm.safeParseAsync(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const newRecord = await prisma.customer.create({
    data: {
      status: "ACTIVE",
      email: validateFields.data.email,
      company: validateFields.data.company,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  if (!newRecord) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/customers");
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

"use server"

import { cache } from "react";
import prisma from "@/prisma/db";
import { ABDEnum, Customer } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { _AddCustomerForm } from "@/prisma/zod";
import { z } from "zod";
import { cookies } from 'next/headers'


export const setCustomerId = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: {
      id: customerId
    }
  });

  if (!customer) return null;

  const res = cookies().set('customerId', customer.id);

  return await res.has('customerId')
}

export const getCustomerId = async () => {
  const customerId = cookies().get('customerId')?.value;

  if (!customerId) return null;

  const customer = await prisma.customer.findUnique({
    where: {
      id: customerId
    }
  });

  if (!customer) return null;

  return customer.id;
}

export const getAll = cache(async (): Promise<Customer[]> => {
  try {
    const all = await prisma.customer.findMany();
    return all;
  } catch (error) {
    return [];
  }
})

export const toggleStatus = async (value: string, newStatus: ABDEnum) => {
  const unique = await prisma.customer.update({
    where: {
      id: value
    },
    data: {
      status: newStatus,
      updatedAt: new Date()

    }
  })

  if (!unique) {
    return {
      error: 'Ocorreu um erro ao realizar o cadastro do assinante.',
    }
  } else {
    revalidatePath('admin/db/subscribers')
    const stringStatus = (newStatus === 'BLOCKED') ? 'bloqueado' : 'desbloqueado';
    return {
      success: `Assinante ${stringStatus} com sucesso`
    }
  }
}

// export const getAllSubscriberPartialInfo = cache(async () => {
//   try {
//     const all = await prisma.user.findMany({
//       select: {
//         id: true,
//         identifier: true,
//         company: true,
//       },
//       where: {
//         status: "ACTIVE",
//         endDate: { gte: new Date() },
//       },
//     });


//     const formattedContracts: ContractPartialInfo[] = contracts.map((contract) => ({
//       id: contract.id,
//       identifier: contract.identifier,
//       company: contract.company,
//     }));

//     return formattedContracts;

//   } catch (error) {
//     console.error("Ocorreu um erro:", error);
//     return [];
//   }
// });

export const addRecord = async (values: z.infer<typeof _AddCustomerForm>) => {

  const validateFields = await _AddCustomerForm.safeParseAsync(values);

  if (!validateFields.success) {
    return {
      error: 'Ocorreu um erro ao realizar o cadastro',
    };
  }

  const newRecord = await prisma.customer.create({
    data: {
      status: "ACTIVE",
      email: validateFields.data.email,
      company: validateFields.data.company,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  })

  if (!newRecord) {
    return {
      error: 'Ocorreu um erro ao realizar o cadastro',
    };
  } else {
    revalidatePath('/admin/db/subscribers')
    return {
      success: 'Cadastro realizado com sucesso',
    };
  }
}

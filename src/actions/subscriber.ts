"use server";

import prisma from "@/prisma/db";
import { ABDEnum, Subscriber } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { _AddSubscriberForm, _UpdateSubscriberForm } from "@/prisma/zod";
import { z } from "zod";
import { cookies } from "next/headers";
import { ClientSecretCredential } from "@azure/identity";
import {
  Client,
  PageIterator,
  type PageIteratorCallback,
  type PageCollection,
} from "@microsoft/microsoft-graph-client";
import { TokenCredentialAuthenticationProvider } from "@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials";
import type { Option } from "@/components/ui/multiple-selector";

interface ISubscriber {
  id: string;
  name: string;
  email: string;
  status: ABDEnum;
  updatedAt: Date;
}

export const toggleStatus = async (value: string, newStatus: ABDEnum) => {
  const unique = await prisma.subscriber.update({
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
  }

  revalidatePath("admin/db/subscribers");
  const stringStatus = newStatus === "BLOCKED" ? "bloqueado" : "desbloqueado";
  return {
    success: `Assinante ${stringStatus} com sucesso`,
  };
};

const getSubscribersFromAzureAD = async (): Promise<ISubscriber[]> => {
  const updatedAt = new Date();
  const subscribers: ISubscriber[] = [];

  try {
    const credential = new ClientSecretCredential(
      process.env.AUTH_MS_ENTRA_TENANT_ID ?? "",
      process.env.AUTH_MS_ENTRA_ID ?? "",
      process.env.AUTH_MS_ENTRA_SECRET ?? ""
    );

    const authProvider = new TokenCredentialAuthenticationProvider(credential, {
      scopes: ["https://graph.microsoft.com/.default"],
    });

    const graphClient = Client.initWithMiddleware({
      authProvider: authProvider,
    });
    const fields = ["displayName", "mail", "id", "accountEnabled"];

    const response: PageCollection = await graphClient
      .api("/users")
      .select(fields)
      .top(999)
      .get();

    const callback: PageIteratorCallback = (user: {
      displayName: string;
      mail: string;
      id: string;
      accountEnabled: boolean;
    }) => {
      if (!user.mail) return true;
      subscribers.push({
        id: user.id,
        name: user.displayName,
        email: user.mail,
        status: user.accountEnabled ? "ACTIVE" : "BLOCKED",
        updatedAt,
      });

      return true;
    };

    const pageIterator = new PageIterator(graphClient, response, callback);

    await pageIterator.iterate();

    return subscribers;
  } catch (error) {
    console.error("Error fetching subscribers:", error);
    return [];
  }
};

const getSubscribersFromDatabase = async (): Promise<Subscriber[]> => {
  const subscribers = await prisma.subscriber.findMany();
  return subscribers;
};

export const updateSubscribers = async () => {
  const toUpdate = [];
  const toCreate = [];
  const updatedAt = new Date();

  const customerId = cookies().get("customerId")?.value;

  try {
    if (!customerId) throw new Error("Customer ID not found");

    const azureADSubscribers = await getSubscribersFromAzureAD();
    const dbSubscribers = await getSubscribersFromDatabase();

    const azureADIds = azureADSubscribers.map((subscriber) => subscriber.id);
    const dbIds = dbSubscribers.map((subscriber) => subscriber.providerId);

    for (const subscriber of azureADSubscribers) {
      if (dbIds.includes(subscriber.id)) {
        toUpdate.push(subscriber);
      } else {
        toCreate.push(subscriber);
      }
    }

    const toDelete = dbSubscribers.filter(
      (subscriber) => !azureADIds.includes(subscriber.id)
    );

    if (toUpdate.length) {
      const updateData = toUpdate.map((subscriber) => ({
        where: {
          providerId: subscriber.id,
        },
        data: {
          status: subscriber.status,
          updatedAt,
        },
      }));

      await prisma.subscriber.updateMany({
        data: updateData,
      });
    }

    if (toCreate.length) {
      await prisma.subscriber.createMany({
        data: toCreate.map((subscriber) => ({
          status: "ACTIVE",
          name: subscriber.name,
          email: subscriber.email,
          office: "",
          image: "",
          customerId,
          providerId: subscriber.id,
          origin: "PROVIDER",
          createdAt: updatedAt,
          updatedAt: updatedAt,
        })),
      });
    }

    if (toDelete.length) {
      await prisma.subscriber.updateMany({
        where: {
          providerId: {
            in: toDelete.map((subscriber) => subscriber.id),
          },
        },
        data: {
          status: "DISABLED",
          updatedAt,
        },
      });
    }

    console.log("Sincronização concluída com sucesso.");
    revalidatePath("admin/db/subscribers");
    return {
      success: "Sincronização concluída com sucesso.",
    };
  } catch (error) {
    console.error("Erro durante a sincronização de dados:", error);
    return {
      success: "Sincronização concluída com sucesso.",
    };
  }
};

export const existEmail = async (email: string) => {
  const exist = await prisma.subscriber.findFirst({
    where: {
      email: email,
    },
  });

  return exist;
};

export const updateSubscriber = async (
  values: z.infer<typeof _UpdateSubscriberForm>
) => {
  const validateFields = await _UpdateSubscriberForm.safeParseAsync(values);
  if (!validateFields.success) {
    return {
      error: "Dados de importação não foram validados",
    };
  }

  const newRecord = await prisma.subscriber.upsert({
    where: {
      providerId: validateFields.data.providerId,
    },
    create: {
      status: "ACTIVE",
      name: validateFields.data.name,
      email: validateFields.data.email,
      office: validateFields.data.office,
      image: validateFields.data.image,
      customerId: validateFields.data.customerId,
      providerId: validateFields.data.providerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    update: {
      status: "ACTIVE",
      name: validateFields.data.name,
      email: validateFields.data.email,
      office: validateFields.data.office,
      image: validateFields.data.image,
      updatedAt: new Date(),
    },
  });

  if (!newRecord) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const addRecord = async (values: z.infer<typeof _AddSubscriberForm>) => {
  const validateFields = await _AddSubscriberForm.safeParseAsync(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const newRecord = await prisma.subscriber.create({
    data: {
      status: "ACTIVE",
      name: validateFields.data.name,
      email: validateFields.data.email,
      office: validateFields.data.office,
      image: validateFields.data.image,
      origin: "APPLICATION",
      customer: {
        connect: {
          id: validateFields.data.customerId,
        },
      },
      providerId: validateFields.data.providerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  if (!newRecord) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/subscribers");
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const searchTerms = async (
  term: string,
  origin: "GiveBack" | "Loan" = "Loan"
): Promise<Option[]> => {
  try {
    const subscribers = await prisma.subscriber.findMany({
      where: {
        OR: [
          {
            name: {
              contains: term,
            },
          },
          {
            email: {
              contains: term,
            },
          },
        ],
        ...(origin === "Loan" ? { AND: { status: "ACTIVE" } } : {}),
      },
      take: 10,
    });

    return subscribers.map((subscriber) => ({
      value: subscriber.id,
      label: subscriber.name + " (" + subscriber.email.toLowerCase() + ")",
    }));
  } catch (error) {
    console.error("Error searching terms:", error);
    return [];
  }
};

export const getSubscriberByEmail = async (
  email: string | null | undefined
) => {
  if (!email) return null;
  const subscriber = await prisma.subscriber.findFirst({
    select: {
      id: true,
    },
    where: {
      email: email,
      status: "ACTIVE",
    },
  });

  return subscriber?.id;
};

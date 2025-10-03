import { cache } from "react";
import prisma from "@/prisma/db";
import { ABDEnum, Subscriber } from "@prisma/client";
import { _AddSubscriberForm, _UpdateSubscriberForm } from "@/prisma/zod";
import type { Option } from "@/components/ui/multiple-selector";


export const getAll = cache(async (status?: ABDEnum): Promise<Subscriber[]> => {
  try {
    const all = await prisma.subscriber.findMany({
      where: {
        status: status
      }
    });
    return all;
  } catch (error) {
    return [];
  }
})


export const getAllPartialInfo = cache(async (status?: ABDEnum): Promise<Option[]> => {
  try {
    const all = await prisma.subscriber.findMany({
      where: {
        status: status
      }
    });

    const options = all.map((subscriber) => {
      return {
        value: subscriber.id,
        label: `${subscriber.name} - ${subscriber.email}`,
        disabled: false,
      }
    })

    return options;
  } catch (error) {
    return [];
  }
})

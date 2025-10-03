"use server";

import prisma from "@/prisma/db";
import { _AddBuildingForm, _AddRoomForm } from "@/prisma/zod";
import { z } from "zod";
import { revalidatePath } from "next/cache";

export const addBuilding = async (values: z.infer<typeof _AddBuildingForm>) => {
  const validateFields = _AddBuildingForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const newBuilding = await prisma.building.create({
    data: {
      name: validateFields.data.name,
      lat: validateFields.data.lat,
      lng: validateFields.data.lng,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  if (!newBuilding) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/locales");
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const addRoom = async (values: z.infer<typeof _AddRoomForm>) => {
  const validateFields = _AddRoomForm.safeParse(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const newRoom = await prisma.room.create({
    data: {
      name: validateFields.data.name,
      instructions: validateFields.data.instructions,
      buildingId: validateFields.data.buildingId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  if (!newRoom) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  } else {
    revalidatePath("/admin/db/locales");
    return {
      success: "Cadastro realizado com sucesso",
    };
  }
};

export const searchTerms = async (term: string) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        building: true,
      },
      where: {
        OR: [
          {
            name: {
              contains: term,

            },
          },
          {
            building: {
              name: {
                contains: term,
  
              },
            },
          },
        ],
      },
      take: 10,
    });

    return rooms.map((room) => ({
      value: room.id,
      label: "[" +
        room.building.name +
        "] " +
        room.name 
    }));
  } catch (error) {
    console.error("Error searching terms:", error);
    return [];
  }
};

export const getRoomsByBuilding = async (buildingId: string) => {
  const rooms = await prisma.room.findMany({
    select: {
      id: true,
      name: true,
    },
    where: {
      buildingId,
    },
  });

  return rooms.map(room => {
    return {
      value: room.id,
      label: room.name
    }
  });
};
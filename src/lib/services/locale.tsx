"use server"

import prisma from "@/prisma/db";
import { _AddBuildingForm, _AddRoomForm } from "@/prisma/zod";
import { Building, Room } from "@prisma/client";
import type { Option } from "@/components/ui/multiple-selector";
import { z } from "zod";
import { revalidatePath } from 'next/cache'


export const getAllBuildings = async (): Promise<Building[]> => {
    try {
        const buildings = await prisma.building.findMany();
        return buildings;
    } catch (error) {
        return [];
    }
}

export const getAllBuildingsPartialInfo = async (): Promise<Option[]> => {
    try {
        const buildings = await prisma.building.findMany();
        const options = buildings.map((building) => {
            return {
                value: building.id,
                label: building.name,
                disabled: false,
            }
        })
        return options;
    } catch (error) {
        return [];
    }
}


export const getAllRooms = async (): Promise<Room[] | null> => {
    try {
        const rooms = await prisma.room.findMany();
        return rooms;
    } catch (error) {
        return null;
    }
}


export const addBuilding = async (values: z.infer<typeof _AddBuildingForm>) => {
    const validateFields = _AddBuildingForm.safeParse(values);

    if (!validateFields.success) {
        return {
            error: 'Ocorreu um erro ao realizar o cadastro',
        };
    }


    const newBuilding = await prisma.building.create({
        data: {
            name: validateFields.data.name,
            lat: validateFields.data.lat,
            lng: validateFields.data.lng,
            createdAt: new Date(),
            updatedAt: new Date(),
        }
    })

    if (!newBuilding) {
        return {
            error: 'Ocorreu um erro ao realizar o cadastro',
        };
    } else {
        revalidatePath('/admin/db/locales')
        return {
            success: 'Cadastro realizado com sucesso',
        };
    }

};


export const addRoom = async (values: z.infer<typeof _AddRoomForm>) => {
    const validateFields = _AddRoomForm.safeParse(values);

    if (!validateFields.success) {
        return {
            error: 'Ocorreu um erro ao realizar o cadastro',
        };
    }


    const newRoom = await prisma.room.create({
        data: {
            name: validateFields.data.name,
            instructions: validateFields.data.instructions,
            buildingId: validateFields.data.buildingId,
            createdAt: new Date(),
            updatedAt: new Date(),
        }
    })

    if (!newRoom) {
        return {
            error: 'Ocorreu um erro ao realizar o cadastro',
        };
    } else {
        revalidatePath('/admin/db/locales')
        return {
            success: 'Cadastro realizado com sucesso',
        };
    }
};


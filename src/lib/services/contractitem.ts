import prisma from "@/prisma/db"
import { _AddContractItemForm } from "@/prisma/zod";
import type { Option } from '@/components/ui/multiple-selector';
import type { ContractItemWithContract, ContractItemView } from "@/prisma/types";

export type Type = {
    name: string
}

export const getAll = async (): Promise<ContractItemWithContract[]> => {
    try {
        const records = await prisma.contractItem.findMany({
            include: {
                contract: true
            }
        });

        return records;
    } catch (error) {
        console.log(error);
        return [];
    }
}

export const getAllContractItemsTypes = async (): Promise<Option[]> => {
    try {
        const contractItemTypes = await prisma.contractItemType.findMany();
        return contractItemTypes.map((contractItemType) => {
            return {
                value: contractItemType.id,
                label: contractItemType.name,
            }
        });
    } catch (error) {
        return [];
    }
}

export const getAllContractItemsWithContract = async (): Promise<ContractItemWithContract[]> => {
    try {
        const contractItems = await prisma.contractItem.findMany({
            include: {
                contract: true,
                contractItemType: true
            }
        });

        return contractItems;
    } catch (error) {
        console.log(error);
        return [];
    }
}


export const getContractItemById = async (value: string): Promise<ContractItemView | null> => {
    try {
        const data = await prisma.contractItem.findUnique({
            include: {
                contract: true,
                contractItemType: true,
                asset: true,
                assetModel: true
            },
            where: {
                id: value
            }
        });

        if (!data) return null;

        return data;
    } catch (error) {
        console.log(error);
        return null
    }
}

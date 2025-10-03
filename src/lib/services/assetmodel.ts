import prisma from "@/prisma/db";
import type { Option } from "@/components/ui/multiple-selector";


export const getAllAssetModelByContractItem = async (id: string): Promise<Option[]> => {
    try {
        const assetModels = await prisma.assetModel.findMany({
            select: {
                id: true,
                brand: true,
                model: true
            },
            where: {
                contractItemId: id
            }
        })

        const options = assetModels.map((assetModel) => {
            return {
                label: `${assetModel.brand} ${assetModel.model}`,
                value: assetModel.id,
                disabled: false,
            }
        })

        return options;
    } catch (error) {
        return [];
    }
}

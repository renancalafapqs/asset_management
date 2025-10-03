import { getAssetById, getChildrensById, getParentById } from "@/lib/services/asset";
import { getExchangesByAsset } from "@/lib/services/exchange";
import { AssetViewForm } from "@/app/admin/db/assets/_components/view";
import { type AssetRelationship } from "@/prisma/types";
import { redirect } from "next/navigation";

export default async function AssetViewPage({ params }: { params: { id: string } }) {
    let relationships: AssetRelationship[] = [];

    const id = params.id;
    const asset = await getAssetById(id)
    if (!asset) return redirect('/admin/db/assets');

    if (asset.parentId) {
        const parent = await getParentById(asset.parentId);
        if (parent) relationships.push(parent);
    }

    const childrens = await getChildrensById(id);
    if (childrens.length > 0) {
        relationships.push(...childrens);
    }

    const exchanges = await getExchangesByAsset(id);

    return (
        <AssetViewForm asset={asset} relationships={relationships} exchanges={exchanges} />
    )

}


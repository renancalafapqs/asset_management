import { EditAssetForm } from "../../_components/edit-form";
import { editAssetById, getAllAssetsByContractOnlyStock } from "@/lib/services/asset";
import { redirect } from "next/navigation";

interface AssetEditPageProps {
	params: {
		id: string;
	};
}

const AssetEditPage = async ({ params }: AssetEditPageProps) => {
	const id = params.id;
	const asset = await editAssetById(id)
	if (!asset || asset.status !== 'ACTIVE') return redirect('/admin/db/assets');

	const assetList = await getAllAssetsByContractOnlyStock(asset.contractId, id);

	return (
		<div className="justify-center w-2/3 mx-auto">
			<EditAssetForm asset={asset} assetList={assetList} />
		</div>
	);
}

export default AssetEditPage
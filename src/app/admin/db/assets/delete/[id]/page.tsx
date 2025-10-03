import { DeleteAssetForm } from "../../_components/delete-form";
import { editAssetById } from "@/lib/services/asset";
import { redirect } from "next/navigation";

interface AssetDeletePageProps {
	params: {
		id: string;
	};
}

const AssetDeletePage = async ({ params }: AssetDeletePageProps) => {
	const id = params.id;
	const asset = await editAssetById(id)
	if (!asset || asset.status !== 'ACTIVE') return redirect('/admin/db/assets');


	return (
		<div className="justify-center w-2/3 mx-auto">
			<DeleteAssetForm asset={asset} />
		</div>
	);
}

export default AssetDeletePage
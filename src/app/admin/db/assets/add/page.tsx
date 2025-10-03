import { AddAssetForm } from "../_components/add-form";
import { getAllActiveContracts } from "@/lib/services/contract";

export default async function AssetAddPage() {

	const data = await getAllActiveContracts();

	return (
		<div className="justify-center w-2/3 mx-auto">
			<AddAssetForm contracts={data} />
		</div>
	);
}

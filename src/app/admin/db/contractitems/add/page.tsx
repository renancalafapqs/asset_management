import { getAllActiveContracts } from "@/lib/services/contract";
import { AddForm } from "../_components/add-form";
import { getAllContractItemsTypes } from "@/lib/services/contractitem";

export default async function ContractItemAddPage() {
	const contractItemTypes = await getAllContractItemsTypes();
	const contracts = await getAllActiveContracts();

	return (
		<div className="justify-center w-2/3 mx-auto">
			<AddForm contractItemTypes={contractItemTypes} contracts={contracts} />
		</div>
	);
}

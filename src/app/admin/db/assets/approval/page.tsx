import ApprovalForm from "../_components/approval-form";
import { getAllActiveContracts } from "@/lib/services/contract";

export default async function AssetApprovalPage() {
	const data = await getAllActiveContracts();

	return (
		<div className="justify-center w-2/3 mx-auto">
			<ApprovalForm contracts={data} />
		</div>
	);
}

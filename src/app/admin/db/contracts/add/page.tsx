import { AddForm } from "../_components/add-form";
import { getAllActiveCalcMem } from "@/lib/services/calcmed";

export default async function ContractAddPage() {
	const options = await getAllActiveCalcMem();
	
	return (
		<div className="justify-center w-2/3 mx-auto">
			<AddForm calcMems={options} />
		</div>
	);
}

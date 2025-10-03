import { EditForm } from "../../_components/edit-form";
import { editCalcMemById, getAllProgDiscount } from "@/lib/services/calcmed";
import { redirect } from "next/navigation";
import React from "react";

interface CalcMedEditPageProps {
	params: {
		id: string;
	};
}

const CalcMedEditPage = async ({ params }: CalcMedEditPageProps) => {
	const options = await getAllProgDiscount();
	const id = params.id;
	const calcMem = await editCalcMemById(id)
	if (!calcMem) return redirect('/admin/db/calc-med');

	return (
		<div className="justify-center w-2/3 mx-auto">
			<EditForm calcMem={calcMem} progDiscounts={options} />
		</div>
	);
}

export default CalcMedEditPage;
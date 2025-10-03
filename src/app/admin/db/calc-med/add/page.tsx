import { getAllProgDiscount } from "@/lib/services/calcmed";
import { AddForm } from "../_components/add-form";

export default async function CalcMedAddPage() {
        const options = await getAllProgDiscount();
        return (
                <div className="justify-center w-2/3 mx-auto">
                        <AddForm progDiscounts={options} />
                </div>
        );
}

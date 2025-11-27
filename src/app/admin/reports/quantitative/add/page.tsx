import { AddForm } from "../_components/add-form";
import { getAllActiveDepartments } from "@/lib/services/department";

export default async function QuantitativeAddPage() {
        const options = await getAllActiveDepartments();
        return (
                <div className="justify-center w-2/3 mx-auto">
                        <AddForm departments={options} />
                </div>
        );
}

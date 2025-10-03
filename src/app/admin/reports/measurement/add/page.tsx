import { AddForm } from "../_components/add-form";
import { getAllActiveContracts } from "@/lib/services/contract";

export default async function MeasurementAddPage() {
        const options = await getAllActiveContracts();
        return (
                <div className="justify-center w-2/3 mx-auto">
                        <AddForm contracts={options} />
                </div>
        );
}

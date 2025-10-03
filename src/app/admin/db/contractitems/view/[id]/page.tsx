import { getContractItemById } from "@/lib/services/contractitem";
import { ContractItemViewForm } from "../../_components/view";
import { redirect } from "next/navigation";

export default async function ContractItemViewPage({ params }: { params: { id: string } }) {
    const id = params.id;
    const data = await getContractItemById(id)
    if (!data) return redirect('/admin/db/contractitems');

    return (
        <ContractItemViewForm contractItem={data} />
    )

}


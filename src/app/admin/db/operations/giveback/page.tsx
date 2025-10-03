
import { getAllPartialInfo } from "@/lib/services/contract";
import { GiveBackForm } from "../_components/giveback-form";

const OperationsGiveBackPage = async () => {
    const data = await getAllPartialInfo();

    return (
        <GiveBackForm contracts={data} />
    );

};

export default OperationsGiveBackPage;
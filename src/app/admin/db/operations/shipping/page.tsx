
import { getAllBuildingsPartialInfo } from "@/lib/services/locale";
import { ShippingForm } from "../_components/shipping-form";

const OperationsShippingPage = async () => {
    const data = await getAllBuildingsPartialInfo();
    
    return (
        <ShippingForm buildings={data}/>
    );

};

export default OperationsShippingPage;
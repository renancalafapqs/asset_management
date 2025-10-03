
import { getAllPartialInfo } from "@/lib/services/contract";
import { LoanForm } from "../_components/loan-form";

const OperationsLoanPage = async () => {
    const data = await getAllPartialInfo();

    return (
        <LoanForm contracts={data} />
    );

};

export default OperationsLoanPage;
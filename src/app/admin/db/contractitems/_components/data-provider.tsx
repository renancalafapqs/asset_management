import { ContractItemTable } from './table';
import { contractItemsColumns } from './table-columns';
import { getAllContractItemsWithContract } from '@/lib/services/contractitem'; 

async function ContractItemDataProvider() {
	const allContractItems = await getAllContractItemsWithContract();
        return <ContractItemTable data={allContractItems} columns={contractItemsColumns} />;
}

export default ContractItemDataProvider;
import { OperationTable } from './table';
import { Columns } from './table-columns';
import { getAll } from '@/lib/services/exchange';

const OperationDataProvider = async () => {
        const allExchanges = await getAll();
        return <OperationTable data={allExchanges} columns={Columns} />;
}

export default OperationDataProvider;
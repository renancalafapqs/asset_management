import { DataTable } from './table';
import { Columns } from './table-columns';
import { getAll } from '@/lib/services/calcmed'; 

async function DataProvider() {
	const data = await getAll();
        return <DataTable data={data} columns={Columns} />;
}

export default DataProvider;
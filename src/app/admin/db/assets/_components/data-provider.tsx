import { AssetTable } from './table';
import { assetColumns } from './table-columns';
import { getAll } from '@/lib/services/asset';

async function AssetDataProvider() {
	const allAssets = await getAll();
        return <AssetTable data={allAssets} columns={assetColumns} />;
}

export default AssetDataProvider;
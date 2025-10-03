import LocaleContextProvider from './context/localeContext';
import { BuildingTable } from './building-table';
import { RoomTable } from './room-table';
import { buildingColumns, roomColumns } from './table-columns';
import { getAllBuildings, getAllRooms } from '@/lib/services/locale';



async function LocalesDataProvider() {
        const allBuilding = await getAllBuildings();
        const allRooms = await getAllRooms();

        if (!allBuilding || !allRooms) return null;

        return (
                <LocaleContextProvider>
                        <div className='flex flex-col xl:flex-row justify-between items-start gap-5'>
                                <BuildingTable data={allBuilding} columns={buildingColumns} />
                                <RoomTable data={allRooms} columns={roomColumns} buildings={allBuilding.map(building => {
                                        return {
                                                value: building.id,
                                                label: building.name
                                        }
                                })} />
                        </div>
                </LocaleContextProvider>
        )
}

export default LocalesDataProvider;
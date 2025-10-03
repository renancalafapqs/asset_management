"use client"

import { ColumnDef } from "@tanstack/react-table";
import Icon from "@/components/ui/icon";


import { Button } from "@/components/ui/button";
import { Building, Room } from "@prisma/client";


const getSortIcon = (column: any) => {
    if (column.getIsSorted() === "asc") {
        return 'arrow_upward_alt';
    } else if (column.getIsSorted() === 'desc') {
        return 'arrow_downward_alt';
    } else {
        return 'swap_vert';
    }
}

export const buildingColumns: ColumnDef<Building>[] = [
    {
        accessorKey: "id"
    },
    {
        accessorKey: "lat",
        enableHiding: true,
    },
    {
        accessorKey: "lng",
        enableHiding: true,
    },
    {
        accessorKey: "name",
        maxSize: 5,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Nome do Prédio</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
]

export const roomColumns: ColumnDef<Room>[] = [
    {
        accessorKey: "id"
    },
    {
        accessorKey: "name",
        maxSize: 5,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Nome da Sala</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
    {
        accessorKey: "buildingId",
        enableHiding: true
    }
]

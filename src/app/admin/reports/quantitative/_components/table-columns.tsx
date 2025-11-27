"use client"

import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import Icon from "@/components/ui/icon";

import { format } from 'date-fns';

import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

import { fontAlata } from "@/lib/fonts";
import { Button } from "@/components/ui/button";
import { getStatusMapping } from "@/lib/status";
import { Badge } from "@/components/ui/badge";
import { type Status } from '@/lib/status';
import { Report } from "@prisma/client";


const getSortIcon = (column: any) => {
    if (column.getIsSorted() === "asc") {
        return 'arrow_upward_alt';
    } else if (column.getIsSorted() === 'desc') {
        return 'arrow_downward_alt';
    } else {
        return 'swap_vert';
    }
}

export const Columns: ColumnDef<Report>[] = [
    {
        accessorKey: "id"
    },
    {
        accessorKey: "initials",
        maxSize: 5,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Sigla</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: ({ row }) => {
            const { initials } = row.original as Report;
            return (
                <div className="flex flex-col gap-2">
                    <span className="text-sm font-semibold">{initials}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "department",
        maxSize: 100,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Departamento</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: ({ row }) => {
            const { department } = row.original as Report;
            return (
                <div className="flex flex-col gap-2">
                    <span className="text-sm">{department}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "totaldep",
        maxSize: 3,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Total</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const type = props.getValue<string>();
            return (
                <Badge variant="secondary">
                    {type}
                </Badge>
            )
        },
    }
]

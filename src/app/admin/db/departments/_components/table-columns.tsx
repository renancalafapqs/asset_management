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
import { Department } from "@prisma/client";


const getSortIcon = (column: any) => {
    if (column.getIsSorted() === "asc") {
        return 'arrow_upward_alt';
    } else if (column.getIsSorted() === 'desc') {
        return 'arrow_downward_alt';
    } else {
        return 'swap_vert';
    }
}

export const Columns: ColumnDef<Department>[] = [
    {
        accessorKey: "id"
    },
    {
        accessorKey: "status",
        maxSize: 5,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Status</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const status = props.getValue<Status>();
            const badgeStatus = getStatusMapping(status, "ABD");

            return (
                <div className="flex flex-row gap-4 justify-start items-center">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger>
                                <Badge variant={badgeStatus.variant}>{badgeStatus.label}</Badge>
                            </TooltipTrigger>
                            <TooltipContent className={cn(fontAlata.className, "capitalize text-[12px] rounded-t-xl")}>
                                <p>{badgeStatus.label}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            );
        },
    },
    {
        accessorKey: "initials",
        maxSize: 1,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Iniciais</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
    {
        accessorKey: "name",
        maxSize: 1,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Nome do Departamento</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
    {
        accessorKey: "cc",
        maxSize: 1,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Centro de Custo</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
    {
        accessorKey: "createdAt",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Data de Criação</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const startDate = props.getValue<Date | null>();
            return (
                <span>{startDate && format(startDate, 'dd/MM/yyyy')}</span>
            );
        },
    },
    {
        accessorKey: "updatedAt",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Última Atualização</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const endDate = props.getValue<Date | null>();
            return (
                <span>{endDate && format(endDate, 'dd/MM/yyyy')}</span>
            );
        },
    },
]

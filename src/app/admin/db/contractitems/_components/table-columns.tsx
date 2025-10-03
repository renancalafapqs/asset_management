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
import { ContractItemWithContract } from "@/prisma/types";
import { type Status } from '@/lib/status';


const getSortIcon = (column: any) => {
    if (column.getIsSorted() === "asc") {
        return 'arrow_upward_alt';
    } else if (column.getIsSorted() === 'desc') {
        return 'arrow_downward_alt';
    } else {
        return 'swap_vert';
    }
}

export const contractItemsColumns: ColumnDef<ContractItemWithContract>[] = [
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
        accessorKey: "contract",
        maxSize: 1,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Contrato</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const contractName = props.row.original.contract.company;
            const contractId = props.row.original.contract.identifier;

            return (
                <div className="flex flex-col gap-4 justify-center items-start">
                    <span>{contractName}</span>
                    <span className="text-[10px]">ID: {contractId}</span>
                </div>
            );
        }
    },
    {
        accessorKey: "contractItemType.name",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Agrupador</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
    {
        accessorKey: "description",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Descrição</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
    {
        accessorKey: "rv",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Valor Diário de Locação (R$)</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const num = props.getValue<number>().toFixed(2)
            return `R$ ${num}`;
        }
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
                    <span>Data de Entrada</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const createdAt = props.getValue<Date | null>();
            if (!createdAt) return <span></span>;
            return (
                <span>{format(createdAt, 'dd/MM/yyyy')}</span>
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
            const updatedAt = props.getValue<Date | null>();
            if (!updatedAt) return <span></span>;
            return (
                <span>{format(updatedAt, 'dd/MM/yyyy')}</span>
            );
        },
    }
]

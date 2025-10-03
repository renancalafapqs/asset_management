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
} from "@/components/ui/tooltip"
import { fontAlata, fontMono } from "@/lib/fonts";
import { Button } from "@/components/ui/button";
import { getStatusMapping, Status } from "@/lib/status";
import { Badge } from "@/components/ui/badge";
import type { AssetColumns } from "@/prisma/types";


const getSortIcon = (column: any) => {
    if (column.getIsSorted() === "asc") {
        return 'arrow_upward_alt';
    } else if (column.getIsSorted() === 'desc') {
        return 'arrow_downward_alt';
    } else {
        return 'swap_vert';
    }
}

export const assetColumns: ColumnDef<AssetColumns>[] = [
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
            const badgeStatus = getStatusMapping(status, 'Asset');
            const hasParent = props.row.original.parent;
            const hasParentIcon = hasParent ? "escalator_warning" : "boy";
            const hasParentColor = hasParent ? "text-primary" : "text-success";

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
                        <Tooltip>
                            <TooltipTrigger>
                                <span className={cn("text-primary bg-foreground/5 rounded-xl py-2 px-4 text-[18px]", fontMono.className)}>{props.row.original.children.length}</span>
                            </TooltipTrigger>
                            <TooltipContent className={cn(fontAlata.className, "text-[12px] rounded-t-xl")}>
                                <p>{props.row.original.children.length} dependentes</p>
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger>
                                <Icon className={cn(hasParentColor, 'bg-foreground/5 rounded-xl p-2')}>{hasParentIcon}</Icon>
                            </TooltipTrigger>
                            <TooltipContent className={cn(fontAlata.className, "text-[12px] rounded-t-xl")}>
                                <p>{hasParent ? "É dependente de um ativo" : "Não é dependente de outro ativo"}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            );

        },
    },
    {
        accessorKey: "identifier",
        accessorFn: (row) => `${row.identifier} ${row.serialnumber}`,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>ID</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {

            const identifier = props.row.original.identifier
            const serialnumber = props.row.original.serialnumber

            return (
                <div className="flex flex-col">
                    <span>{identifier}</span>
                    <span className="text-[10px] text-foreground/40">S/N: {serialnumber}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "contractitem",
        accessorFn: (row) => `${row.contractItem.description} ${row.contract.identifier} ${row.contract.company}`,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Item de Contrato</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const contractItem = props.row.original.contractItem.description
            const contract = props.row.original.contract.identifier

            return (
                <div className="flex flex-col">
                    <span>{contractItem}</span>
                    <span className="text-[10px] text-foreground/40">CNo: {contract}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "assetModel",
        accessorFn: (row) => `${row.assetModel.brand} ${row.assetModel.model}`,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Marca/Modelo</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const model = props.row.original.assetModel.model;
            const brand = props.row.original.assetModel.brand;

            return (
                <div className="flex flex-col">
                    <span>{model}</span>
                    <span className="text-[10px] text-foreground/40">Marca: {brand}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "registeredIn",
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
            const registeredIn = props.getValue<Date | null>();
            if (!registeredIn) return <span></span>;
            return (
                <span>{format(registeredIn, 'dd/MM/yyyy')}</span>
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
    },
]

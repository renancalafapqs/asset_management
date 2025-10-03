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
import { fontAlata } from "@/lib/fonts";
import { Button } from "@/components/ui/button";
import { getStatusMapping, Status } from "@/lib/status";
import { Badge } from "@/components/ui/badge";
import type { ExchangeColumns } from "@/prisma/types";

const getSortIcon = (column: any) => {
    if (column.getIsSorted() === "asc") {
        return 'arrow_upward_alt';
    } else if (column.getIsSorted() === 'desc') {
        return 'arrow_downward_alt';
    } else {
        return 'swap_vert';
    }
}

export const Columns: ColumnDef<ExchangeColumns>[] = [
    {
        accessorKey: "id"
    },
    {
        accessorKey: "status",
        accessorFn: (row) => row.status,
        enableGlobalFilter: true,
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
            const badgeStatus = getStatusMapping(status, 'Loan');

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
        }
    },
    {
        accessorKey: "asset",
        accessorFn: (row) => `${row.asset.identifier} ${row.asset.serialnumber}`,
        enableGlobalFilter: true,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Informações do Ativo</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const asset = props.row.original.asset as ExchangeColumns['asset'];
            if (!asset) return <span></span>;

            return (
                <div className="flex flex-col">
                    <span>{asset.identifier}</span>
                    <span className="text-[10px] text-foreground/40">S/N: {asset.serialnumber}</span>
                    <span className="text-[10px] text-foreground/40">Modelo: {asset.assetModel.brand} / {asset.assetModel.model} </span>
                    <span className="text-[10px] text-foreground/40">Item de Contrato: {asset.contractItem.description}</span>
                </div>
            );
        }
    },
    {
        accessorKey: "subscriber",
        accessorFn: (row) => `${row.subscriber.name} ${row.subscriber.email}`,
        enableGlobalFilter: true,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Informações do Responsável</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const subscriber = props.row.original.subscriber as ExchangeColumns['subscriber'];
            if (!subscriber) return <span></span>;

            return (
                <div className="flex flex-col">
                    <span>{subscriber.name}</span>
                    <span className="text-[10px] text-foreground/40">E-mail: {subscriber.email}</span>
                </div>
            );
        }
    },
    {
        accessorKey: "department",
        accessorFn: (row) => `${row.department.name} ${row.department.initials} ${row.department.cc}`,
        enableGlobalFilter: true,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Informações da Área</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const department = props.row.original.department as ExchangeColumns['department'];
            const locale = props.row.original.room as ExchangeColumns['room'];
            if (!department) return <span></span>;

            return (
                <div className="flex flex-col">
                    <span>{department.initials} - {department.name}</span>
                    <span className="text-[10px] text-foreground/40">Centro de Custo: {department.cc}</span>
                    <span className="text-[10px] text-foreground/40">Local: {locale.building.name} | {locale.name}</span>
                </div>
            );
        }
    },
    {
        accessorKey: "exchangeInfo",
        accessorFn: (row) => `${row.exchangeGroupId} ${row.loanDate}`,
        enableGlobalFilter: true,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between w-full"
                >
                    <span>Informações Gerais</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const loanDate: Date = props.row.original.loanDate;
            const devDate: Date | null = props.row.original.devDate;
            const exchangeGroup: string = props.row.original.exchangeGroupId;
            return (
                <div className="flex flex-col">
                    <span className="text-[12px] text-foreground/40">Empréstimo em: {format(loanDate, 'dd/MM/yyyy')}</span>
                    <span className="text-[12px] text-foreground/40">{devDate ? 'Devolução em: ' + format(devDate, 'dd/MM/yyyy') : ''}</span>
                    <span className="text-[12px] text-foreground/40">{exchangeGroup ? 'Grupo: ' + exchangeGroup : ''}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "createdAt",
        enableGlobalFilter: true,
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
            const createdAt = props.row.original.createdAt as Date | null;
            return (
                <span>{createdAt && format(createdAt, 'dd/MM/yyyy')}</span>
            );
        },
    },
]

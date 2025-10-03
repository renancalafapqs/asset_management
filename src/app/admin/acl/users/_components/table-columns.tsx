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
import type { UserColumns } from "@/prisma/types";


const getSortIcon = (column: any) => {
    if (column.getIsSorted() === "asc") {
        return 'arrow_upward_alt';
    } else if (column.getIsSorted() === 'desc') {
        return 'arrow_downward_alt';
    } else {
        return 'swap_vert';
    }
}

export const Columns: ColumnDef<UserColumns>[] = [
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
        accessorKey: "name",
        maxSize: 1,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Nome do Usuário</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
    {
        accessorKey: "email",
        maxSize: 1,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>E-mail</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
    },
    {
        accessorKey: "roles",
        maxSize: 1,
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="flex items-center justify-between gap-2 w-full"
                >
                    <span>Funções</span>
                    <Icon className="text-[15px]">{getSortIcon(column)}</Icon>
                </Button>
            )
        },
        cell: (props) => {
            const roles = props.getValue<{ id: string, name: string }[]>();
            return (
                <div className="flex flex-row gap-4 justify-start items-center">
                    {roles.map(role => (
                        <Badge variant="outline" key={role.id}>{role.name}</Badge>
                    ))}
                </div>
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
            const createdAt = props.getValue<Date | null>();
            return (
                <span>{createdAt && format(createdAt, 'dd/MM/yyyy')}</span>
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
            return (
                <span>{updatedAt && format(updatedAt, 'dd/MM/yyyy')}</span>
            );
        },
    },
]

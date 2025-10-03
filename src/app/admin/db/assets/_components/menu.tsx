"use client"

import * as React from "react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuLabel, ContextMenuTrigger } from "@/components/ui/context-menu";
import Icon from "@/components/ui/icon";
import { useRouter } from 'next/navigation'
import { useToast } from "@/components/ui/use-toast";


type MenuProps = {
    data: any,
    children: React.ReactNode;
};

export const Menu = React.memo(function Menu({ children, data }: MenuProps) {
    const identifier = data.getValue("identifier");
    const id = data.getValue("id");
    const status = data.getValue("status");

    const router = useRouter();
    const { toast } = useToast();

    const isDisable = ({ action }: { action: string }): boolean => {

        const permissions: { [key: string]: boolean } = {
            view: false,
            edit: status !== 'ACTIVE',
            create_dependent: status === 'DISABLED',
            disable: !['ACTIVE', 'MAINTENANCE'].includes(status),
            loan: status !== 'ACTIVE',
            transfer: status !== 'LOANED',
            return: status !== 'LOANED',
            maintenance: status !== 'ACTIVE'
        }

        return permissions[action] || false;
    };



    return (
        <ContextMenu>
            <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuLabel>{identifier}</ContextMenuLabel>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={isDisable({ action: 'view' })} onClick={() => router.push(`/admin/db/assets/view/${id}`)}>
                    <Icon className="text-info">info_i</Icon>
                    Visualizar
                </ContextMenuItem>
                <ContextMenuItem disabled={isDisable({ action: 'edit' })} onClick={() => router.push(`/admin/db/assets/edit/${id}`)}>
                    <Icon className="text-purple">edit_note</Icon>
                    Editar
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={isDisable({ action: 'disable' })} onClick={() => router.push(`/admin/db/assets/delete/${id}`)}>
                    <Icon className="text-danger">delete</Icon>
                    Desabilitar
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={isDisable({ action: 'loan' })}>
                    <Icon className="text-success">contract_edit</Icon>
                    Emprestar
                </ContextMenuItem>
                <ContextMenuItem disabled={isDisable({ action: 'transfer' })}>
                    <Icon className="text-brown">partner_exchange</Icon>
                    Transferir
                </ContextMenuItem>
                <ContextMenuItem disabled={isDisable({ action: 'return' })}>
                    <Icon className="text-orange">assignment_return</Icon>
                    Devolver
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={isDisable({ action: 'maintenance' })}>
                    <Icon className="text-info">build_circle</Icon>
                    Realizar Manutenção
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
});


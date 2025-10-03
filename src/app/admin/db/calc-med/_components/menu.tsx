"use client"

import * as React from "react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuLabel, ContextMenuTrigger } from "@/components/ui/context-menu";
import Icon from "@/components/ui/icon";
import { useRouter } from 'next/navigation'
import { toggleStatus } from "@/actions/calcmed";
import { useToast } from "@/components/ui/use-toast";

type MenuProps = {
    data: any,
    children: React.ReactNode;
};

export const Menu = React.memo(function Menu({ children, data }: MenuProps) {
    const name = data.getValue("name");
    const id = data.getValue("id");
    const status = data.getValue("status");

    const router = useRouter()
    const { toast } = useToast();

    const handleStatus = async () => {
        const newStatus = (status === 'BLOCKED') ? 'ACTIVE' : 'BLOCKED';
        const result = await toggleStatus(id, newStatus);
        if (result.success) {
            toast({
                variant: 'success',
                title: result.success
            })
        }
    }


    const isDisable = ({ action }: { action: string }): boolean => {

        const permissions: { [key: string]: boolean } = {
            view: false,
            edit: status !== 'ACTIVE',
            block: status === 'DISABLED'
        }

        return permissions[action] || false;
    };



    return (
        <ContextMenu>
            <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuLabel>{name}</ContextMenuLabel>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={isDisable({ action: 'edit' })} onClick={() => router.push(`calc-med/edit/${id}`)}>
                    <Icon className="text-primary">edit</Icon>
                    Editar
                </ContextMenuItem>
                <ContextMenuItem disabled={isDisable({ action: 'block' })} onClick={() => handleStatus()}>
                    <Icon className={status == 'BLOCKED' ? "text-success" : "text-danger"}>{status == 'BLOCKED' ? 'lock_open' : 'lock'}</Icon>
                    {status == 'BLOCKED' ? 'Desbloquear' : 'Bloquear'}
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
});

"use client"

import * as React from "react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuLabel, ContextMenuTrigger } from "@/components/ui/context-menu";
import Icon from "@/components/ui/icon";
import { useRouter } from 'next/navigation'
import { useToast } from "@/components/ui/use-toast";
import { toggleStatus } from "@/actions/contractitem";

type MenuProps = {
    data: any,
    children: React.ReactNode;
};

export const Menu = React.memo(function Menu({ children, data }: MenuProps) {
    const description = data.getValue("description");
    const id = data.getValue("id");
    const status = data.getValue("status");
    const { toast } = useToast()
    const router = useRouter()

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
            block: status === 'DISABLED'
        }

        return permissions[action] || false;
    };

    return (
        <ContextMenu>
            <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuLabel>{description}</ContextMenuLabel>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={isDisable({ action: 'view' })} onClick={() => router.push(`/admin/db/contractitems/view/${id}`)}>
                    <Icon className="text-info">info_i</Icon>
                    Visualizar
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={isDisable({ action: 'block' })} onClick={() => handleStatus()}>
                    <Icon className={status == 'BLOCKED' ? "text-success" : "text-danger"}>{status == 'BLOCKED' ? 'lock_open' : 'lock'}</Icon>
                    {status == 'BLOCKED' ? 'Desbloquear' : 'Bloquear'}
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
});

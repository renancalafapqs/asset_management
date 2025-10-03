"use client"

import * as React from "react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuLabel, ContextMenuTrigger } from "@/components/ui/context-menu";
import Icon from "@/components/ui/icon";
import { useRouter } from 'next/navigation'

type MenuProps = {
    data: any,
    children: React.ReactNode;
    openMapDialog: (lat: number, lng: number, title: string) => void;
};

export const Menu = React.memo(function Menu({ children, data, openMapDialog }: MenuProps) {
    const id = data.getValue('id');
    const name = data.getValue("name");
    const lat = data.getValue("lat");
    const lng = data.getValue("lng");

    const router = useRouter()

    return (
        <ContextMenu>
            <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuLabel>{name}</ContextMenuLabel>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={!lat && !lng} onClick={() => openMapDialog(lat, lng, name)}>
                    <Icon className="text-info">location_on</Icon>
                    Visualizar no Mapa
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
});

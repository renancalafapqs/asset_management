"use client"

import * as React from "react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuLabel, ContextMenuTrigger } from "@/components/ui/context-menu";
import Icon from "@/components/ui/icon";
import { getJson, setFinished } from "@/actions/report";
import { useToast } from "@/components/ui/use-toast";

type MenuProps = {
    data: any,
    children: React.ReactNode;
};

export const Menu = React.memo(function Menu({ children, data }: MenuProps) {
    const name = data.getValue("name");
    const id: string = data.getValue("id");
    const status = data.getValue("status");
    const { toast } = useToast();

    const isDisable = ({ action }: { action: string }): boolean => {

        const permissions: { [key: string]: boolean } = {
            view: false,
            markdone: status !== 'DRAFT',
            download: !["DRAFT", "FINISHED"].includes(status)
        }

        return permissions[action] || false;
    };

    const markDone = async () => {
        try {
            const response = await setFinished(id);
            if ('error' in response) {
                throw new Error(response.error);
            } else {
                toast({
                    variant: 'success',
                    title: "Relatório marcado como oficial"
                })
            }
        } catch (e) {
            toast({
                variant: 'destructive',
                title: "Erro ao marcar relatório como oficial",
            })
        }
    };

    const handleXLSX = async () => {
        try {
            const result = await getJson(id);
            const plugin_url = 'https://utils.rogeriolima.io/generate_excel';
            const response = await fetch(plugin_url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: result?.toString(),
            });

            if (!response.ok) {
                throw new Error("Failed to download the file");
            }

            const data = await response.json();
            const base64String = data.file;

            const a = document.createElement("a");
            a.href = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64String}`;
            const timestamp = new Date().getTime();
            a.download = `${name}__${timestamp}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (error) {
            console.error("Error downloading the file:", error);
        }
    };


    return (
        <ContextMenu>
            <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuLabel>{name}</ContextMenuLabel>
                <ContextMenuSeparator />
                <ContextMenuItem disabled={isDisable({ action: 'markdone' })} onClick={() => markDone()}>
                    <Icon className="text-success">done_all</Icon>
                    Marcar como Oficial
                </ContextMenuItem>
                <ContextMenuItem disabled={isDisable({ action: 'download' })} onClick={() => handleXLSX()}>
                    <Icon className="text-primary">cloud_download</Icon>
                    Baixar XLSX
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
});

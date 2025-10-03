"use client";

import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"

import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils";
import { fontAlata } from "@/lib/fonts";
import Icon from "@/components/ui/icon";
import React from "react";
import { setCustomerId } from "@/actions/customer";
import { updateSubscribers } from "@/actions/subscriber";


export const UpdateSubscribersDialog = () => {
    const [open, setOpen] = React.useState(false);
    const [cycle, setCycle] = React.useState('new');
    const [message, setMessage] = React.useState('');

    const handleUpdateSubscriber = async () => {
        setCycle('updating');
        setMessage('Atualizando assinantes...');

        const hasCustomer = await setCustomerId('clwkk2ebt0004add436i5i9g0');
        if (!hasCustomer) return null;

        const res = await updateSubscribers();

        if (res?.success) {
            setCycle('finished');
            setMessage('Assinantes atualizados com sucesso!');
        } else {
            setCycle('finished');
            setMessage('Erro ao atualizar assinantes!');
        }
    }


    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button onClick={() => { setCycle('new') }}>
                    <Icon className="mr-2 text-white">play_for_work</Icon>
                    Atualizar Assinantes
                </Button>
            </DialogTrigger>
            <DialogContent className="border-none shadow-xl">
                <DialogHeader>
                    <div className="flex flex-row justify-start items-center">
                        <Icon className="h-6 w-6 mr-4">play_for_work</Icon>
                        <h1 className={cn(fontAlata.className, "text-[24px]")}>Atualização dos Assinantes</h1>
                        <hr className="text-foreground/20 pb-2 mt-3" />
                    </div>
                </DialogHeader>
                <div>
                    {cycle == 'new' ? (
                        <>
                            <p>Tem certeza que deseja atualizar os assinantes?</p>
                            <span className="text-sm text-danger">Essa ação pode levar alguns minutos..</span>
                        </>
                    ) : (
                        <>
                            {message}
                        </>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={['updating'].includes(cycle)}>Cancelar</Button>
                    <Button variant="success" onClick={handleUpdateSubscriber} disabled={['updating', 'finished'].includes(cycle)}>
                        Atualizar
                    </Button>
                </DialogFooter>
            </DialogContent>

        </Dialog >
    );

};
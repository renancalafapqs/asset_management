"use client"

import * as React from "react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuLabel, ContextMenuTrigger } from "@/components/ui/context-menu";
import Icon from "@/components/ui/icon";
import type { ExchangeColumns } from "@/prisma/types";
import type { Row } from '@tanstack/react-table';
import { useToast } from "@/components/ui/use-toast";
import { sendEmail, getTermByExchangeId } from "@/actions/term";
import { cancelLoan } from "@/actions/exchange";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useDropzone } from 'react-dropzone';

type MenuProps = {
    row: Row<ExchangeColumns>,
    children: React.ReactNode;
    onTableUpdate: () => void;
};

export const Menu = ({ children, row, onTableUpdate }: MenuProps) => {
    const data = row.original;
    const { toast } = useToast();
    const [isUploading, setIsUploading] = React.useState(false);
    const [dialogOpened, setDialogOpened] = React.useState(false);


    const isDisable = ({ action }: { action: string }): boolean => {

        const permissions: { [key: string]: boolean } = {
            send: !['RTNOTSIGNED', 'LONOTSIGNED'].includes(data.status),
            attach: !['RTNOTSIGNED', 'LONOTSIGNED'].includes(data.status),
            printLoan: false,
            printGiveBack: ['LONOTSIGNED', 'ACTIVE'].includes(data.status),
            cancel: !['LONOTSIGNED'].includes(data.status),
        }

        return permissions[action] || false;
    };

    const handleSendTerm = async () => {
        let operation = 'LOAN';

        if (data.status == 'RTNOTSIGNED') {
            operation = 'RETURN';
        }

        const term = data.terms.filter(term => term.operation == operation)

        void sendEmail(term[0].id).then((result) => {
            if (result.success) {
                toast({
                    title: `O termo ${data.asset.identifier} foi enviado com sucesso`,
                    variant: 'success',
                });
            } else {
                toast({
                    title: `O termo ${data.asset.identifier} não foi enviado`,
                    variant: 'default',
                });
            }
        })
    }

    const handleOpenTerm = async (operation: 'LOAN' | 'RETURN') => {
        const term = await getTermByExchangeId(data.id, operation);

        if (!term) {
            toast({
                title: `O termo ${data.asset.identifier} não foi encontrado`,
                variant: 'default',
            });
            return;
        } else if ('error' in term) {
            toast({
                title: term.error,
                variant: 'default',
            });
            return;
        } else {
            if (term.pdf) {
                window.open(`${term.pdf}`, '_blank');
                return;
            }
            window.open(`/terms/${term.id}?token=${term.token}`, '_blank');
        }
    }

    const handleCancel = async () => {
        const canceledLoan = await cancelLoan(data.id);

        if (canceledLoan.success) {
            toast({
                title: canceledLoan.success,
                variant: 'success',
            });
            return;
        }

        toast({
            title: 'Não foi possível cancelar a movimentação, tente novamente mais tarde.',
            variant: 'destructive',
        });
    }
    const maxSize = 5 * 1024 * 1024; // 5 MB em bytes

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: { 'application/pdf': ['.pdf'] }, // Aceitar tipos de arquivos específicos
        maxSize,
        maxFiles: 1,
        onDrop: async (acceptedFiles) => {
            setIsUploading(true); // Indicar que o upload começou

            if (acceptedFiles.length === 0) {
                toast({
                    title: 'Nenhum arquivo aceitável foi selecionado.',
                    variant: 'destructive',
                });
                setIsUploading(false);
                return;
            }

            let operation = 'LOAN';

            if (data.status == 'RTNOTSIGNED') {
                operation = 'RETURN';
            }

            const term = data.terms.filter(term => term.operation == operation)

            const formData = new FormData();

            acceptedFiles.forEach((file) => {
                formData.append('file', file);
                formData.append('termId', term[0].id)
                formData.append('subscriberId', data.subscriber.id)
            });

            try {
                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error('Erro ao fazer upload do arquivo.');
                } else {
                    setDialogOpened(false);
                    onTableUpdate();
                }


            } catch (error) {
                toast({
                    title: `Erro no Upload: ${error}`,
                    variant: 'destructive',
                });
                setIsUploading(false);

            }
        },
    });


    return (
        <Dialog open={dialogOpened} onOpenChange={setDialogOpened}>
            <ContextMenu>
                <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
                <ContextMenuContent>
                    <ContextMenuLabel>{data.asset.identifier}</ContextMenuLabel>
                    <ContextMenuItem disabled={isDisable({ action: 'cancel' })} onClick={() => handleCancel()}>
                        <Icon className="text-destructive">contract_delete</Icon>
                        Cancelar Empréstimo
                    </ContextMenuItem>
                    <ContextMenuSeparator />
                    <ContextMenuItem disabled={isDisable({ action: 'printLoan' })} onClick={() => handleOpenTerm('LOAN')}>
                        <Icon className="text-success">edit_document</Icon>
                        Termo de Empréstimo
                    </ContextMenuItem>
                    <ContextMenuItem disabled={isDisable({ action: 'printGiveBack' })} onClick={() => handleOpenTerm('RETURN')}>
                        <Icon className="text-destructive">article_shortcut</Icon>
                        Termo de Devolução
                    </ContextMenuItem>
                    <ContextMenuSeparator />
                    <ContextMenuItem disabled={isDisable({ action: 'send' })} onClick={handleSendTerm}>
                        <Icon className="text-primary">outgoing_mail</Icon>
                        Enviar Termo
                    </ContextMenuItem>
                    <DialogTrigger asChild>
                        <ContextMenuItem disabled={isDisable({ action: 'send' })}>
                            <Icon className="text-primary">attachment</Icon>
                            Anexar Termo
                        </ContextMenuItem>
                    </DialogTrigger>
                </ContextMenuContent>
            </ContextMenu>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-sans">Anexar Termo</DialogTitle>
                    <DialogDescription>
                        Utilize o espaço abaixo para fazer upload do termo
                    </DialogDescription>
                    <div
                        {...getRootProps({
                            className: `
                            dropzone 
                            flex flex-col 
                            justify-center-items items-center 
                            border-2 border-dashed border-gray-300 
                            rounded-lg p-12 
                            cursor-pointer 
                            h-72
                            ${isDragActive ? 'bg-background/50' : 'bg-background'}
                            `})
                        }
                    >
                        <input {...getInputProps()} />
                        <p className="text-foreground">{isDragActive ? 'Solte os arquivos aqui...' : 'Arraste arquivos aqui ou clique para selecionar'}</p>
                    </div>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
};


'use client';

import React, { useState } from "react";
import Image from 'next/image';
import type { TermPrint } from "@/prisma/types";
import { Button } from "../ui/button";
import CurrentDateTime from '@/components/ui/currentdatetime';
import '@/styles/print.css';
import type { Session } from "next-auth";
import { getSubscriberByEmail } from "@/actions/subscriber";
import { signIn } from "@/actions/term";
import { Pencil2Icon } from "@radix-ui/react-icons";


interface GiveBackDocumentProps {
    term: TermPrint;
    session: Session | null;
}

interface SignedTerm {
    id: string;
    signed: boolean,
    signedAt: Date | null,
    signedBy: {
        name: string | undefined,
        email: string | undefined,
    } | null,
}


export const GiveBackDocument: React.FC<GiveBackDocumentProps> = ({ term, session }: GiveBackDocumentProps) => {
    const [dataSigned, setDataSigned] = useState<SignedTerm | undefined>({
        id: term.id,
        signed: term.signed,
        signedAt: term.signedAt,
        signedBy: {
            name: term.signedBy?.name,
            email: term.signedBy?.email
        }
    })

    const handleSign = async () => {
        const subscriberId = await getSubscriberByEmail(session?.user?.email);
        if (!subscriberId) return false;
        await signIn(term.id, subscriberId).then(res => {
            if ('error' in res) {
                return false;
            }
            setDataSigned(res);
        });
    }
    return (
        <div className='page' data-size="A4">
            <meta httpEquiv="Content-Type" content="text/html; charset=UTF-8" />
            <meta charSet="utf-8" />
            <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <title>Ponto Informatizado - Cautela de Devolução</title>
            <div className="flex flex-col items-center py-4">
                <div className="mx-auto container overflow-auto">
                    <div className="border-b border-foreground/20 flex flex-wrap">
                        <div className="flex flex-col justify-center items-center w-1/4 p-4">
                            <Image
                                src="/brand/alpekwh.svg"
                                alt="Logo"
                                width={180}
                                height={180}
                            />
                        </div>
                        <div className="flex-grow w-1/2 flex justify-center items-center p-2">
                            <p className="text-lg font-bold text-center">
                                Cautela de Devolução<br />
                                Ponto Informatizado
                            </p>
                        </div>
                        <div className="flex-none w-1/4 p-2">
                            <div className="border-l-4 border-t border-r border-foreground/40 p-1 text-center">
                                <p>Solicitação Interna</p>
                            </div>
                            <div className="border-l-4 border-y border-r border-foreground/40 p-1 text-center">
                                <p className="text-sm">SINT-TIT-001/A</p>
                            </div>
                        </div>
                    </div>
                    <div className="py-5">
                        <div className="bg-foreground/10 rounded-lg text-center py-3">
                            <p className="text-sm font-bold">Informações do Usuário</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap border-b border-foreground/20">
                        <div className="bg-gray-200 w-1/4 p-2">
                            <p className="text-sm font-bold">Nome do Usuário</p>
                        </div>
                        <div className="w-3/4 p-2 text-center">
                            <p className="text-sm">{term.subscriber.name}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap border-b border-foreground/20">
                        <div className="bg-gray-200 w-1/4 p-2">
                            <p className="text-sm font-bold">E-mail</p>
                        </div>
                        <div className="w-3/4 p-2 text-center">
                            <p className="text-sm">{term.subscriber.email}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap border-b border-foreground/20">
                        <div className="bg-gray-200 w-1/4 p-2">
                            <p className="text-sm font-bold">Departamento</p>
                        </div>
                        <div className="w-3/4 p-2 text-center">
                            <p className="text-sm">{term.exchanges[0].department.initials} - {term.exchanges[0].department.name} - {term.exchanges[0].department.cc}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap border-b border-foreground/20">
                        <div className="bg-gray-200 w-1/4 p-2">
                            <p className="text-sm font-bold">Chamado Nº</p>
                        </div>
                        <div className="w-3/4 p-2 text-center">
                            <p className="text-sm">
                                {
                                    term.exchanges[0].tickets
                                        .filter(ticket => ticket.type == 'RETURN')
                                        .map(item => item.ticket)
                                }
                            </p>
                        </div>
                    </div>

                    <div className="py-5">
                        <div className="bg-foreground/10 rounded-lg text-center py-3">
                            <p className="text-sm font-bold">Informações dos Equipamentos</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap border-b border-foreground/20">
                        <div className="bg-gray-200 w-1/6 p-2 text-center">
                            <p className="text-sm font-bold">Código (F)</p>
                        </div>
                        <div className="bg-gray-200 w-1/6 p-2 text-center">
                            <p className="text-sm font-bold">No Série</p>
                        </div>
                        <div className="bg-gray-200 w-1/3 p-2 text-center">
                            <p className="text-sm font-bold">Item de Contrato</p>
                        </div>
                        <div className="bg-gray-200 w-1/3 p-2 text-center">
                            <p className="text-sm font-bold">Marca / Modelo</p>
                        </div>
                    </div>
                    {term.exchanges.map(exchange => {
                        return (
                            <div key={exchange.id} className="flex flex-wrap border-b border-foreground/20">
                                <div className="w-1/6 p-2 text-center">
                                    <p className="text-sm">{exchange.asset.identifier}</p>
                                </div>
                                <div className="w-1/6 p-2 text-center">
                                    <p className="text-sm">{exchange.asset.serialnumber}</p>
                                </div>
                                <div className="w-1/3 p-2 text-center">
                                    <p className="text-sm">{exchange.asset.contractItem.description}</p>
                                </div>
                                <div className="w-1/3 p-2 text-center">
                                    <p className="text-sm">{exchange.asset.assetModel.brand} / {exchange.asset.assetModel.model}</p>
                                </div>
                            </div>
                        );
                    })}
                    <div className="py-2">
                        <div className="flex flex-col bg-foreground/5 border-b border-foreground/20  rounded-lg text-left py-2">
                            <p className="text-sm font-bold m-2 pb-2">Observações</p>
                            <p className="text-sm ml-3">&nbsp;{term.exchanges[0].details ?? "Não há observações nesta movimentação."}</p>
                        </div>
                    </div>
                    <div className="py-2">
                        <div className="bg-gray-200 text-left mx-2 border border-foreground/5 rounded-lg p-5">
                            <p className="text-sm font-bold">
                                Confirmo a devolução dos equipamentos mencionados acima, todos em bom estado de conservação. Realizei uma inspeção cuidadosa para garantir que todos os itens estão funcionando corretamente e não apresentam danos ou sinais de desgaste além do uso normal. Estou devolvendo estes equipamentos nas mesmas condições em que foram recebidos, conforme acordado no momento da entrega.
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap border-b border-foreground/20">
                        <div className="bg-gray-200 w-1/4 p-2">
                            <p className="text-sm font-bold">Assinatura/Carimbo</p>
                        </div>
                        <div className="w-3/4 p-2 text-center">
                            {!dataSigned?.signed ?
                                <Button type="button" className="no-print" onClick={() => handleSign()} variant="success">
                                    <Pencil2Icon className="mr-4" />
                                    Assine este termo
                                </Button> :
                                dataSigned.signedBy?.name
                            }
                        </div>
                    </div>
                    <div className="flex flex-wrap border-b border-foreground/20">
                        <div className="bg-gray-200 w-1/4 p-2">
                            <p className="text-sm font-bold">Data/Hora</p>
                        </div>
                        <div className="w-3/4 p-2 text-center no-print">
                            {!dataSigned?.signed ? <CurrentDateTime /> : <p>{dataSigned.signedAt?.toLocaleString()}</p>}
                        </div>
                    </div>
                    <div className="flex flex-wrap border-b border-foreground/20">
                        <div className="bg-gray-200 w-1/4 p-2">
                            <p className="text-sm font-bold">Contato Telefônico</p>
                        </div>
                        <div className="w-3/4 p-2 text-center">
                            <p className="text-sm">&nbsp;</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap">
                        <div className="bg-gray-200 w-1/4 p-2">
                            <p className="text-sm font-bold">Emitido por</p>
                        </div>
                        <div className="w-3/4 p-2 text-center">
                            <p className="text-sm">{`${term.issuer.name} (${term.issuer.email})`}</p>
                        </div>
                    </div>
                    {/* <div className="flex flex-wrap py-5">
                        <div className="border-l-4 border-foreground rounded-lg bg-foreground/5 w-full">
                            <p className="text-sm font-bold text-left m-6">
                                Em caso de extravio, furto ou roubo do(s) equipamento(s), fico ciente de notificar imediatamente a Gerência de TI/TCOM, providenciar a lavratura do Boletim de Ocorrência Policial e comunicar ao superior imediato.
                            </p>
                        </div>
                    </div> */}
                </div>
            </div>
        </div>
    );
}


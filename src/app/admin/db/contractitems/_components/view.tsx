"use client";

import { cn } from "@/lib/utils";
import { fontAlata, fontJosefin } from "@/lib/fonts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ContractItemView } from "@/prisma/types";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { getStatusMapping } from "@/lib/status";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import Icon from "@/components/ui/icon";

export function ContractItemViewForm({ contractItem }: { contractItem: ContractItemView }) {

    const badgeStatus = getStatusMapping(contractItem.status, "ABD");

    return (
        <Card className="w-full border-none">
            <CardHeader className={cn(fontJosefin.className, "flex flex-row justify-end border-r-4 border-foreground/50 p-1 pr-4 rounded-lg items-center")}>
                Detalhes do Item de Contrato
            </CardHeader>
            <CardContent>
                <Card className="w-full shadow-none">
                    <CardContent className="grid grid-cols-1 mt-5 items-start">
                        <div className="items-start">
                            <div className="flex flex-row justify-between items-center px-4 py-2 border-b-2 border-foreground/5">
                                <h2 className="text-lg font-medium text-gray-800">{contractItem.description}</h2>
                                <Badge variant={badgeStatus.variant}>{badgeStatus.label}</Badge>
                            </div>
                            <div className="px-4 py-5 sm:p-6 grid grid-cols-1 gap-5 xl:grid-cols-3">
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">IDB</span>
                                    <span className={cn(fontAlata.className, "font-bold")}>
                                        {contractItem.id}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Agrupador</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {contractItem.contractItemType.name}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Contrato</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {contractItem.contract.identifier + ' / ' + contractItem.contract.company}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Data de Criação</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {format(contractItem.createdAt.toISOString(), 'dd/MM/yyyy')}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Data de Atualização</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {contractItem.updatedAt && format(contractItem.updatedAt.toISOString(), 'dd/MM/yyyy')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="w-full grid grid-cols-1 xl:grid-cols-2 gap-5 shadow-none mt-5">
                    <CardContent>
                        <div className="flex flex-col justify-start items-center">
                            <div className="flex flex-row justify-start items-center w-full border-b-2 border-foreground/10 pb-2">
                                <Icon className="w-[20px] h-[20px] mr-3 text-primary">link</Icon>
                                <h2 className="text-lg font-bold">Ativos</h2>
                            </div>
                            <Table className="mt-5">
                                <TableBody>
                                    {contractItem.asset?.length ? contractItem.asset.map(e => (
                                        <TableRow className="border-foreground/5" key={e.id}>
                                            <TableCell>{e.serialnumber}</TableCell>
                                            <TableCell>{e.identifier}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell className="text-foreground text-center">Não há relacionamentos</TableCell>
                                        </TableRow>
                                    )}

                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                    <CardContent>
                        <div className="flex flex-col justify-start items-center">
                            <div className="flex flex-row justify-start items-center w-full border-b-2 border-foreground/10 pb-2">
                                <Icon className="w-[20px] h-[20px] mr-3 text-primary">partner_exchange</Icon>
                                <h2 className="text-md font-bold">Modelos Associados</h2>
                            </div>
                            <Table className="mt-5">
                                <TableBody>
                                    {contractItem.assetModel?.length ? contractItem.assetModel.map(e => (
                                        <TableRow className="border-foreground/5" key={e.id}>
                                            <TableCell>{e.brand + ' | ' + e.model}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell className="text-foreground text-center">Não há registros</TableCell>
                                        </TableRow>
                                    )}

                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </CardContent>
        </Card>

    );

};
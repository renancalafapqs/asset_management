"use client";

import { cn } from "@/lib/utils";
import { fontAlata, fontJosefin } from "@/lib/fonts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Image from "next/image";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { getStatusMapping } from "@/lib/status";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import Icon from "@/components/ui/icon";
import { type AssetView, type AssetRelationship, type ExchangeSelect } from "@/prisma/types";

interface AssetViewFormProps {
    asset: AssetView;
    relationships: AssetRelationship[];
    exchanges: ExchangeSelect[];
}


export function AssetViewForm({ asset, relationships, exchanges }: AssetViewFormProps) {

    const badgeStatus = getStatusMapping(asset.status, "Asset");

    return (
        <Card className="w-full border-none">
            <CardHeader className={cn(fontJosefin.className, "flex flex-row justify-end border-r-4 border-foreground/50 p-1 pr-4 rounded-lg items-center")}>
                Detalhes do Ativo
            </CardHeader>
            <CardContent>
                <Card className="w-full shadow-none">
                    <CardContent className="grid xl:grid-cols-6 mt-5 items-start">
                        <div className="flex items-center justify-start col-span-1 mt-3">
                            {asset.assetModel.image ? <Image className="border-2 border-foreground/20 hidden xl:block" alt={asset.identifier} src={asset.assetModel.image} width={250} height={250} /> : <div className="w-[250px] h-[250px]"></div>}
                        </div>
                        <div className="col-span-5 items-start">
                            <div className="flex flex-row justify-between items-center px-4 py-2 border-b-2 border-foreground/5">
                                <h2 className="text-lg font-medium text-gray-800">{asset.assetModel.brand + ` | ` + asset.assetModel.model}</h2>
                                <Badge variant={badgeStatus.variant}>{badgeStatus.label}</Badge>
                            </div>
                            <div className="px-4 py-5 sm:p-6 grid grid-cols-1 gap-5 xl:grid-cols-3">
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">IDB</span>
                                    <span className={cn(fontAlata.className, "font-bold")}>
                                        {asset.id}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Identificador</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {asset.identifier}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Número de Série</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {asset.serialnumber}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Data de Registro</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {format(asset.registeredIn.toISOString(), 'dd/MM/yyyy')}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Data de Inicialização</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {asset.firstLoanIn ? format(asset.firstLoanIn.toISOString(), 'dd/MM/yyyy') : ' - '}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Data de Devolução</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {asset.returnedIn ? format(asset.returnedIn.toISOString(), 'dd/MM/yyyy') : ' - '}
                                    </span>
                                </div>
                                <div className="flex-col flex">
                                    <span className="text-sm font-light">Data de Atualização</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {asset.updatedAt ? format(asset.updatedAt.toISOString(), 'dd/MM/yyyy') : ' - '}
                                    </span>
                                </div>
                                <div className="flex-col flex col-span-2">
                                    <span className="text-sm font-light">Detalhes</span>
                                    <span className={cn(fontAlata.className, "font-light")}>
                                        {asset.details}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="w-full grid xl:grid-cols-4 gap-5 shadow-none mt-5">
                    <CardContent className="xl:col-span-1">
                        <div className="flex flex-col justify-start items-center">
                            <div className="flex flex-row justify-start items-center w-full border-b-2 border-foreground/10 pb-2">
                                <Icon className="w-[20px] h-[20px] mr-3 text-primary">link</Icon>
                                <h2 className="text-lg font-bold">Relacionamentos</h2>
                            </div>
                            <Table className="mt-5">
                                <TableBody>
                                    {relationships.length ? relationships.map(e => (
                                        <TableRow className="border-foreground/5" key={e.id}>
                                            <TableCell>{e.type === 'Child' ? 'Filho' : 'Pai'}</TableCell>
                                            <TableCell>{e.identifier}</TableCell>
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
                    <CardContent className="xl:col-span-3">
                        <div className="flex flex-col justify-start items-center">
                            <div className="flex flex-row justify-start items-center w-full border-b-2 border-foreground/10 pb-2">
                                <Icon className="w-[20px] h-[20px] mr-3 text-primary">partner_exchange</Icon>
                                <h2 className="text-md font-bold">Movimentações</h2>
                            </div>
                            <Table className="mt-5">
                                <TableHeader>
                                    <TableRow>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Data de empréstimo</TableCell>
                                        <TableCell>Data de devolução</TableCell>
                                        <TableCell>Assinante</TableCell>
                                        <TableCell>Departamento</TableCell>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {exchanges.length ? exchanges.map(e => (
                                        <TableRow className="border-foreground/5" key={e.id}>
                                            <TableCell>{e.status}</TableCell>
                                            <TableCell>{format(e.loanDate.toISOString(), 'dd/MM/yyyy')}</TableCell>
                                            <TableCell>{e.devDate ? format(e.devDate.toISOString(), 'dd/MM/yyyy') : ''}</TableCell>
                                            <TableCell>{e.subscriber.name}</TableCell>
                                            <TableCell>{e.department.initials} | {e.department.name} | {e.department.cc} </TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow className="col-span-5">
                                            <TableCell className="text-foreground text-center" colSpan={5}>Não há registros</TableCell>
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
"use client";

import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button"

import React, { useTransition, useState } from 'react';
import { cn } from "@/lib/utils";
import { fontAlata, fontChakra } from "@/lib/fonts";
import Icon from "@/components/ui/icon";
import { useToast } from "@/components/ui/use-toast"

import { Checkbox } from "@/components/ui/checkbox";

import { _ShipExchangeForm } from "@/prisma/zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getAllExchangesByAsset, shipping } from "@/actions/exchange";
import { z } from "zod";
import { BoxIcon } from "@radix-ui/react-icons";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";

import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectItem,
    SelectContent,
    SelectGroup,
    SelectLabel
} from "@/components/ui/select";

import { Combobox, type ComboBoxItemType } from '@/components/ui/combobox';

import type { ExchangeCheckboxSelect } from "@/prisma/types";
import { Textarea } from "@/components/ui/textarea";
import { getRoomsByBuilding } from "@/actions/locale";

interface ShippingFormProps {
    buildings: ComboBoxItemType[]
}

export const ShippingForm = ({ buildings }: ShippingFormProps) => {
    const [isLoading, setLoading] = useState<boolean>(false);
    const [selectedExchanges, setSelectedExchanges] = useState<ExchangeCheckboxSelect[]>([])
    const [filteredExchanges, setFilteredExchanges] = useState<ExchangeCheckboxSelect[]>([])
    const [rooms, setRooms] = useState<ComboBoxItemType[]>([]);

    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const form = useForm<z.infer<typeof _ShipExchangeForm>>({
        mode: "onSubmit",
        resolver: zodResolver(_ShipExchangeForm),
        defaultValues: {
            ticketId: '',
            exchanges: [],
        }
    })

    const handleAssetSearchChanged = async (value: string) => {
        if (value.length > 3) {
            const data = await getAllExchangesByAsset(value);
            setFilteredExchanges(data);
        }
    }


    const handleBuildingChanged = async (value: string) => {
        const data = await getRoomsByBuilding(value);
        setRooms(data);
    }

    const handleCheckboxChange = (checked: string | boolean, item: ExchangeCheckboxSelect) => {
        let newSelectedExchanges: ExchangeCheckboxSelect[];

        if (checked) {
            newSelectedExchanges = [...selectedExchanges, item];
        } else {
            newSelectedExchanges = selectedExchanges.filter(selected => selected.id !== item.id);
        }

        // Atualiza as seleções de checkbox e o total
        setSelectedExchanges(newSelectedExchanges);
    };


    const onSubmit = async (data: z.infer<typeof _ShipExchangeForm>) => {
        startTransition(() => {
            void shipping(data).then((result) => {
                if (result.success) {
                    form.reset();
                    setSelectedExchanges([]);
                    setFilteredExchanges([]);
                }
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Transferência realizada com sucesso" : "Erro ao realizar a transferência"
                })
            })
        })
    };

    const combinedExchanges = [
        ...selectedExchanges,
        ...filteredExchanges.filter(exchange => !selectedExchanges.some(selected => selected.id === exchange.id))
    ];

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="flex flex-col gap-5">
                    <div className="flex flex-row justify-start items-center pl-2">
                        <Icon className="text-warning text-[32px] mr-3">local_shipping</Icon>
                        <h1 className={cn(fontAlata.className, "text-[24px]")}>Transferência Física</h1>
                    </div>
                    <hr className="text-foreground/20 pb-2 mt-3" />
                    <div className="grid grid-cols-1 xl:grid-cols-8 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <h1 className="xl:col-span-8">Informações do Novo Local</h1>
                        <FormField
                            control={form.control}
                            name="ticketId"
                            disabled={isLoading}
                            render={({ field }) => (
                                <FormItem className="xl:col-span-2">
                                    <FormLabel>Ticket ID</FormLabel>
                                    <FormControl>
                                        <Input icon="chat_info" placeholder="Ticket ID" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o identificador do chamado.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="buildingId"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Prédio</FormLabel>
                                    <FormControl>
                                        <Select onValueChange={(e) => { field.onChange(e); handleBuildingChanged(e) }} value={field.value}>
                                            <SelectTrigger icon="domain">
                                                <SelectValue placeholder="Escolha um prédio..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Em qual prédio está localizada?</SelectLabel>
                                                    {buildings.map((building) => {
                                                        return (
                                                            <SelectItem className="text-[12px] p-2 cursor-pointer hover:bg-foreground/10" key={building.value} value={building.value}>{building.label}</SelectItem>
                                                        )
                                                    })}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o prédio destino.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />


                        <FormField
                            control={form.control}
                            name="roomId"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Prédio</FormLabel>
                                    <FormControl>
                                        <Select onValueChange={field.onChange} value={field.value} disabled={!rooms}>
                                            <SelectTrigger icon="pin_drop">
                                                <SelectValue placeholder="Escolha uma sala..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Em qual prédio está localizada?</SelectLabel>
                                                    {rooms.map((room) => {
                                                        return (
                                                            <SelectItem className="text-[12px] p-2 cursor-pointer hover:bg-foreground/10" key={room.value} value={room.value}>{room.label}</SelectItem>
                                                        )
                                                    })}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o prédio destino.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <hr className="xl:col-span-8 text-foreground/20 my-5" />

                        <h1 className="xl:col-span-8">Informações dos Ativos</h1>

                        <FormField
                            control={form.control}
                            name="exchanges"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-8">
                                    <FormLabel>Quais movimentações irão ser recolhidas?</FormLabel>
                                    <FormControl>
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="border-none">
                                                    <TableHead colSpan={6} className="h-12 border-none">
                                                        <Input icon="search" placeholder="Pesquisar ativos..." onChange={(e) => handleAssetSearchChanged(e?.target?.value)} />
                                                    </TableHead>
                                                </TableRow>
                                                <TableRow className="border-foreground/20">
                                                    <TableHead>
                                                        <BoxIcon />
                                                    </TableHead>
                                                    <TableHead className="text-center">ID</TableHead>
                                                    <TableHead className="text-center">No de Série</TableHead>
                                                    <TableHead className="text-center">Item de Contrato</TableHead>
                                                    <TableHead className="text-center">Marca/Modelo</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {(filteredExchanges.length == 0 && selectedExchanges.length == 0) || isLoading ? (
                                                    <TableRow>
                                                        <TableCell colSpan={6} className="text-center">
                                                            {isLoading ? 'Carregando...' : 'Não existem ativos baseada na sua pesquisa'}
                                                        </TableCell>
                                                    </TableRow>) : combinedExchanges.map((item) => {
                                                        return (
                                                            <TableRow key={`row_${item.id}`} className="border-foreground/20">
                                                                <TableCell className="text-center">
                                                                    <FormField
                                                                        key={item.id}
                                                                        control={form.control}
                                                                        name="exchanges"
                                                                        disabled={isLoading}
                                                                        render={({ field }) => {
                                                                            return (
                                                                                <FormItem
                                                                                    key={item.id}
                                                                                    className="flex flex-row items-start space-x-3 space-y-0"
                                                                                >
                                                                                    <FormControl>
                                                                                        <Checkbox
                                                                                            checked={field.value?.includes(item.id)}
                                                                                            onCheckedChange={(checked) => {
                                                                                                handleCheckboxChange(checked, item);
                                                                                                return checked
                                                                                                    ? field.onChange([...field.value, item.id])
                                                                                                    : field.onChange(
                                                                                                        field.value?.filter(
                                                                                                            (value: string) => value !== item.id
                                                                                                        )
                                                                                                    )
                                                                                            }}
                                                                                        />
                                                                                    </FormControl>
                                                                                </FormItem>
                                                                            )
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell className="text-center">{item.asset.identifier}</TableCell>
                                                                <TableCell className="text-center">{item.asset.serialnumber}</TableCell>
                                                                <TableCell className="text-center">{item.asset.contractItem.description}</TableCell>
                                                                <TableCell className="text-center">{item.asset.assetModel.brand} / {item.asset.assetModel.model}</TableCell>
                                                            </TableRow>
                                                        )
                                                    })}
                                            </TableBody>
                                        </Table>
                                    </FormControl>
                                    <FormDescription>
                                        Informe um ou mais movimentações
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>

                            )}
                        />

                        <FormField
                            control={form.control}
                            name="details"
                            disabled={isLoading}
                            render={({ field }) => (
                                <FormItem className="xl:col-span-8">
                                    <FormLabel>Observações:</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            className='w-full rounded-xl'
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        Se houver algum detalhe sobre essa transferência, informe aqui.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                    </div>

                    <div className="flex flex-col justify-end items-end">
                        <hr className="text-foreground/20 pb-2 mt-3 w-full" />
                        <Button
                            type="submit"
                            className={cn(fontChakra.className, "bg-warning hover:bg-warning/60 text-black h-10 w-1/3 xl:w-1/6 text-[14px] justify-center shadow-lg mt-5 rounded-[10px] text-center")}
                            disabled={isPending}
                        >
                            Movimentar
                        </Button>
                    </div>
                </div>
            </form>
        </Form>
    );

};
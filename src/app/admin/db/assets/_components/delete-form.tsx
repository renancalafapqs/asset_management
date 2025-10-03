"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _AssetModel, _DeleteAssetForm } from "@/prisma/zod";

import { useForm } from "react-hook-form";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";
import { z } from "zod";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { Button } from "@/components/ui/button"
import { CalendarIcon } from "@radix-ui/react-icons"
import { format } from "date-fns"

import React, { useTransition } from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { delRecord } from "@/actions/asset";

import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast"
import { type AssetEdit } from "@/prisma/types";
import { Calendar } from "@/components/ui/calendar";
import { useRouter } from "next/navigation";

interface DeleteAssetFormProps {
    asset: AssetEdit
}

export function DeleteAssetForm({ asset }: DeleteAssetFormProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const router = useRouter();

    const form = useForm<z.infer<typeof _AssetModel>>({
        mode: "onBlur",
        resolver: zodResolver(_DeleteAssetForm),
        defaultValues: {
            identifier: asset.identifier,
            serialnumber: asset.serialnumber,
            childrens: asset.children.map(child => {
                return {
                    id: child.id,
                    label: child.identifier,
                    value: child.id,
                    disabled: false,
                }
            }),
            contractId: asset.contractId,
            contractItemId: asset.contractItemId,
            assetModelId: asset.assetModelId,
            parentId: asset.parentId,
            registeredIn: asset.registeredIn,
            details: asset.details,
        }
    })


    const onSubmit = async (data: z.infer<typeof _AssetModel>) => {
        startTransition(() => {
            void delRecord(asset.id, data).then((result) => {
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Ativo desabilitado com sucesso" : "Erro ao desabilitar o ativo"
                })
            })
        });

        router.push("/admin/db/assets");

    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Desativação de Ativo</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="identifier"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Identificador</FormLabel>
                                    <FormControl>
                                        <Input icon="tag" placeholder="Identificador" {...field} disabled={true} />
                                    </FormControl>
                                    <FormDescription>Informe o identificador único para este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="serialnumber"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Número de Série</FormLabel>
                                    <FormControl>
                                        <Input icon="fingerprint" placeholder="No de Série" {...field} disabled={true} />
                                    </FormControl>
                                    <FormDescription>Informe o número de série para este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="contractId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Contrato</FormLabel>
                                    <FormControl>
                                        <Select value={field.value} disabled={true}>
                                            <SelectTrigger icon="contract">
                                                <SelectValue placeholder="Selecione um contrato" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Contrato</SelectLabel>
                                                    <SelectItem key={asset.contract.id} value={asset.contract.id}>{asset.contract.identifier} | {asset.contract.company}</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o contrato relacionado a este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="contractItemId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Item de Contrato</FormLabel>
                                    <FormControl>
                                        <Select value={field.value} disabled={true}>
                                            <SelectTrigger icon="category">
                                                <SelectValue placeholder="Selecione um item de contrato" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Item de Contrato</SelectLabel>
                                                    <SelectItem key={asset.contractItem.id} value={asset.contractItem.id}>{asset.contractItem.description}</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o item de contrato relacionado a este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>

                            )}
                        />
                        <FormField
                            control={form.control}
                            name="assetModelId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Marca/Modelo</FormLabel>
                                    <FormControl>
                                        <Select value={field.value} disabled={true}>
                                            <SelectTrigger icon="computer">
                                                <SelectValue placeholder="Selecione uma marca/modelo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Marca/Modelo</SelectLabel>
                                                    <SelectItem key={asset.assetModel.id} value={asset.assetModel.id}>{asset.assetModel.brand} | {asset.assetModel.model}</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe uma marca/modelo relacionado a este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>

                            )}
                        />
                        <FormField
                            control={form.control}
                            name="returnedIn"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Data de Saída</FormLabel>
                                    <FormControl>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant="ghost"
                                                        className={cn(
                                                            "text-[14px] w-full justify-start border border-foreground/5 rounded-[15px] pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        <CalendarIcon className="mr-3 h-4 w-4" />

                                                        {field.value ? (
                                                            format(field.value, "dd/MM/yyyy")
                                                        ) : (
                                                            <span>Escolha uma data</span>
                                                        )}
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0 border-none rounded-[15px] shadow-lg" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    disabled={(date) =>
                                                        date > new Date() || date < new Date(form.getValues('registeredIn'))
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </FormControl>
                                    <FormDescription>Informe a data de entrada do ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>


                            )}
                        />

                        <FormField
                            control={form.control}
                            name="details"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Observações</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            placeholder="Digite as observações para este ativo."
                                            className="h-[150px] rounded-[10px] resize-none w-full"
                                            value={field.value ?? ''}
                                        />
                                    </FormControl>
                                    <FormDescription>Informe se houver algum detalhe sobre este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <hr className="text-foreground/20 pb-2 mt-5" />
                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            disabled={isPending}
                            className={cn(fontChakra.className, "bg-destructive hover:bg-destructive/60 text-white h-10 w-1/6 text-[14px] justify-center shadow-lg rounded-[10px] text-center")}>
                            {isPending ? "Desabilitando..." : "Desativar"}
                        </Button>
                    </div>
                </form>
            </Form >
        </>
    );

};
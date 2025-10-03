"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _AddContractItemForm } from "@/prisma/zod";

import { useForm } from "react-hook-form";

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
} from "@/components/ui/select";

import type { Option } from "@/components/ui/multiple-selector";

import { Button } from "@/components/ui/button"

import React, { useTransition } from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { addRecord } from "@/actions/contractitem";

import { useToast } from "@/components/ui/use-toast"

import { Switch } from "@/components/ui/switch";

interface AddFormProps {
    contracts: Option[];
    contractItemTypes: Option[];
}

export function AddForm({ contracts, contractItemTypes }: AddFormProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()

    const form = useForm<z.infer<typeof _AddContractItemForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddContractItemForm),
        defaultValues: {
            description: '',
            icon: '',
            contractItemTypeId: '',
            contractId: '',
            rv: 0,
            discount: false,
            gracePeriod: false
        }
    })

    const onSubmit = async (data: z.infer<typeof _AddContractItemForm>) => {
        startTransition(() => {
            void addRecord(data).then((result) => {
                if (result.success) form.reset();
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Item de Contrato criado com sucesso" : "Erro ao criar o item de contrato"
                })
            })
        })
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Novo Item de Contrato</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descrição do Item</FormLabel>
                                    <FormControl>
                                        <Input icon="description" placeholder="Descrição do Item" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe a descrição do item de contrato</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="icon"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ícone</FormLabel>
                                    <FormControl>
                                        <Input icon="mood" placeholder="Nome do ícone" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o nome do icone, ex: mood. Pesquise em: https://fonts.google.com/icons</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="contractItemTypeId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value} disabled={contractItemTypes.length === 0}>
                                        <SelectTrigger icon="category">
                                            <SelectValue placeholder="Selecione um tipo" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>Agrupador</SelectLabel>
                                                {contractItemTypes.map((x) => (
                                                    <SelectItem key={x.value} value={x.value}>{x.label}</SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    <FormDescription>Informe o tipo único para esse item de contrato.</FormDescription>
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
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger icon="contract">
                                                <SelectValue placeholder="Selecione um contrato" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Contrato</SelectLabel>
                                                    {contracts.map((x) => {
                                                        return (
                                                            <SelectItem key={x.value} value={x.value}>{x.label}</SelectItem>
                                                        )
                                                    })}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o contrato relacionado a este item de contrato.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="rv"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Valor da Locação</FormLabel>
                                    <FormControl>
                                        <Input icon="speed_1_2" placeholder="Ex: 0.954" {...field} type="number" />
                                    </FormControl>
                                    <FormDescription>Informe o valor diário da locação deste item de contrato.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="gracePeriod"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-foreground/20 p-3 shadow-sm">
                                    <div className="space-y-0.5">
                                        <FormLabel>Permitir carência do contrato?</FormLabel>
                                        <FormDescription>
                                            Se ativado, este item de contrato é considerado dentro da carência do contrato.
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="discount"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-foreground/20 p-3 shadow-sm">
                                    <div className="space-y-0.5">
                                        <FormLabel>Permitir desconto do item?</FormLabel>
                                        <FormDescription>
                                            Se ativado, este item de contrato sofrerá desconto progressivo baseado na memória de calculo do contrato.
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                    <hr className="text-foreground/20 pb-2 mt-5" />
                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            disabled={isPending}
                            className={cn(fontChakra.className, "bg-success hover:bg-success/60 text-white h-10 w-1/6 text-[14px] justify-center shadow-lg rounded-[10px] text-center")}>
                            Adicionar
                        </Button>
                    </div>
                </form>
            </Form>
        </>
    );

};
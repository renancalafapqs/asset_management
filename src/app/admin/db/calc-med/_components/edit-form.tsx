"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _AddCalcMemForm } from "@/prisma/zod";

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

import { Button } from "@/components/ui/button"

import React, { useTransition } from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { updateRecord } from "@/actions/calcmed";

import { useToast } from "@/components/ui/use-toast"

import { Switch } from "@/components/ui/switch";

import MultipleSelector, { type Option } from "@/components/ui/multiple-selector";
import type { CalcMem } from "@prisma/client";

interface FormProps {
    calcMem: CalcMem,
    progDiscounts: Option[],
}

export function EditForm({ calcMem, progDiscounts }: FormProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()

    const form = useForm<z.infer<typeof _AddCalcMemForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddCalcMemForm),
        defaultValues: {
            name: calcMem.name,
            gracePeriod: calcMem.gracePeriod,
            adjustment: calcMem.adjustment,
            managementPercent: calcMem.managementPercent,
            discount: calcMem.discount,
            progDiscounts: [],
        }
    })

    const isGracePeriod = form.watch("gracePeriod");

    const onSubmit = async (data: z.infer<typeof _AddCalcMemForm>) => {
        startTransition(() => {
            void updateRecord(calcMem.id, data).then((result) => {
                if (result.success) form.reset();
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Cálculo de medição atualizado com sucesso" : "Erro ao tentar atualizar o cálculo de medição "
                })
            })
        })
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Editar Cálculo de Medição</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-2">
                                    <FormLabel>Nome do Cálculo</FormLabel>
                                    <FormControl>
                                        <Input icon="function" placeholder="Nome do Cálculo" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o nome para este cálculo de medição</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="gracePeriod"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-foreground/20 p-3 shadow-sm xl:col-span-3">
                                    <div className="space-y-0.5">
                                        <FormLabel>Permitir carência do contrato?</FormLabel>
                                        <FormDescription>
                                            Se ativado, os itens de contrato do contrato associado a este cálculo serão considerados dentro da carência.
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
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-foreground/20 p-3 shadow-sm xl:col-span-3">
                                    <div className="space-y-0.5">
                                        <FormLabel>Permitir desconto progressivo?</FormLabel>
                                        <FormDescription>
                                            Se ativado, os itens de contrato do contrato associado a este cálculo sofrerão desconto progressivo.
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
                            name="graceDaysPeriod"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Dias de Carência</FormLabel>
                                    <FormControl>
                                        <Input icon="event" placeholder="Dias de Carência" {...field} type="number" disabled={!isGracePeriod} />
                                    </FormControl>
                                    <FormDescription>Informe a quantidade de dias de carência para este cálculo de medição</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="managementPercent"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Percentual (%) da Gestão</FormLabel>
                                    <FormControl>
                                        <Input icon="percent" placeholder="Ex: 13%" {...field} type="number" />
                                    </FormControl>
                                    <FormDescription>Informe o percentual da gestão deste cálculo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="adjustment"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ajuste Contratual (%)</FormLabel>
                                    <FormControl>
                                        <Input icon="percent" placeholder="Ex: 7%" {...field} type="number" />
                                    </FormControl>
                                    <FormDescription>Caso houver, informe o percentual de ajuste do contrato.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            key={JSON.stringify(progDiscounts)}
                            control={form.control}
                            name="progDiscounts"
                            render={({ field }) => {
                                return (
                                    <FormItem className="flex flex-col xl:col-span-3">
                                        <FormLabel>Descontos Progressivos:</FormLabel>
                                        <MultipleSelector
                                            value={field.value}
                                            onChange={field.onChange}
                                            disabled={progDiscounts.length === 0 || form.getValues('discount') === false}
                                            options={progDiscounts}
                                            placeholder="Selecione os descontos progressivos"
                                            emptyIndicator={
                                                <p className="text-center text-sm leading-10 text-gray-600 dark:text-gray-400">
                                                    Não foram encontrados descontos progressivos.
                                                </p>
                                            }
                                        />
                                        <FormMessage />
                                    </FormItem>
                                )
                            }}
                        />

                    </div>
                    <hr className="text-foreground/20 pb-2 mt-5" />
                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            disabled={isPending}
                            className={cn(fontChakra.className, "bg-success hover:bg-success/60 text-white h-10 w-1/6 text-[14px] justify-center shadow-lg rounded-[10px] text-center")}>
                            Salvar
                        </Button>
                    </div>
                </form>
            </Form>
        </>
    );

};
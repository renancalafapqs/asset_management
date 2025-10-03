"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _addMeasurementForm } from "@/prisma/zod";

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

import { useToast } from "@/components/ui/use-toast"

import { type Option } from "@/components/ui/multiple-selector";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { useRouter } from "next/navigation";
import { Textarea } from "@/components/ui/textarea";
import { addMeasurement } from "@/actions/report";

interface FormProps {
    contracts: Option[],
}

const generateExcel = async (data: string) => {
    const plugin_url = 'https://utils.rogeriolima.io/generate_excel';
    const response = await fetch(plugin_url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: data,
    });

    if (!response.ok) {
        throw new Error("Failed to download the file");
    }

    return response.blob();
};


export function AddForm({ contracts }: FormProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()

    const form = useForm<z.infer<typeof _addMeasurementForm>>({
        mode: "onBlur",
        resolver: zodResolver(_addMeasurementForm),
        defaultValues: {
            period: "01/2024"
        }
    })


    const onSubmit = async (data: z.infer<typeof _addMeasurementForm>) => {
        startTransition(() => {
            void addMeasurement(data).then(async (result) => {
                if (result.success) {
                    const plugin_url = 'https://utils.rogeriolima.io/generate_excel';
                    const response = await fetch(plugin_url, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify(result.data),
                    });

                    if (!response.ok) {
                        throw new Error("Failed to download the file");
                    }

                    const data = await response.json();
                    const base64String = data.file;
        
                    const a = document.createElement("a");
                    a.href = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64String}`;
                    const timestamp = new Date().getTime();
                    a.download = data.name + "_" + data.period + ".xlsx";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                };

                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Cálculo de medição criado com sucesso" : "Erro ao criar o cálculo de medição "
                })
            })
        })
    };

    const getMonths = (): Option[] => {
        const months = [];
        for (let i = 0; i < 12; i++) {
            const date = new Date(2020, i, 1); // Ano arbitrário
            const monthName = date.toLocaleString('pt-BR', { month: 'long' });
            months.push({ label: monthName.charAt(0).toUpperCase() + monthName.slice(1), value: i.toString() });
        }
        return months;
    };

    const getYears = (): Option[] => {
        const currentYear = new Date().getFullYear();
        const years = [];

        for (let i = currentYear - 1; i <= currentYear + 3; i++) {
            years.push({ label: i.toString(), value: i.toString() });
        }

        return years;
    };

    const months = getMonths();
    const years = getYears();

    const router = useRouter();

    const periodOnChange = (type: "month" | "year", value: string) => {
        // Supondo que form.period seja a string no formato 'MM/YYYY'
        let [month, year] = form.getValues('period').split('/');

        if (type === "month") {
            // Atualiza o mês
            month = value;
        } else if (type === "year") {
            // Atualiza o ano
            year = value;
        }

        // Atualiza o form.period com o novo valor
        form.setValue('period', `${month}/${year}`);
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Nova Medição</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="contractId"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Contrato</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Escolha o contrato" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {contracts.map((option, idx) => {
                                                return (
                                                    <SelectItem key={idx} value={option.value}>{option.label}</SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                    <FormDescription>Selecione o contrato</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Nome da Medição</FormLabel>
                                    <FormControl>
                                        <Input icon="request_quote" placeholder="Nome da Medição" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o nome para esta medição</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Descrição</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Descrição" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe a descrição para esta medição</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="period"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Período</FormLabel>
                                    <div className="flex flex-row justify-start items-center">
                                        <Select onValueChange={(v) => periodOnChange('month', v)} defaultValue={field.value.split('/')[1]}>
                                            <FormControl>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Escolha o mês" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {months.map((option, idx) => {
                                                    return (
                                                        <SelectItem key={idx} value={option.value}>{option.label}</SelectItem>
                                                    );
                                                })}
                                            </SelectContent>
                                        </Select>
                                        <Select onValueChange={(v) => periodOnChange('year', v)} defaultValue={field.value.split('/')[2]}>
                                            <FormControl>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Escolha o ano" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {years.map((option, idx) => {
                                                    return (
                                                        <SelectItem key={idx} value={option.value}>{option.label}</SelectItem>
                                                    );
                                                })}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <FormDescription>Informe o período desta medição</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                    </div>
                    <hr className="text-foreground/20 pb-2 mt-5" />
                    <div className="flex justify-end gap-5">
                        <Button
                            type="button"
                            disabled={isPending}
                            onClick={() => router.back()}
                            className={cn(fontChakra.className, "bg-outline hover:bg-outline/60 text-foreground h-10 w-1/6 text-[14px] justify-center shadow-lg rounded-[10px] text-center")}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isPending}
                            className={cn(fontChakra.className, "bg-success hover:bg-success/60 text-white h-10 w-1/6 text-[14px] justify-center shadow-lg rounded-[10px] text-center")}>
                            Gerar
                        </Button>
                    </div>
                </form>
            </Form>
        </>
    );

};
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _AddContractForm } from "@/prisma/zod";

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

import type { Option } from '@/components/ui/multiple-selector';

import { Button } from "@/components/ui/button"

import React, { useTransition } from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { addRecord } from "@/actions/contract";

import { useToast } from "@/components/ui/use-toast"

import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from "@radix-ui/react-icons";
import { format } from "date-fns";
import { Select, SelectLabel, SelectGroup, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AddFormProps {
    calcMems: Option[];
}

export function AddForm({ calcMems }: AddFormProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()

    const form = useForm<z.infer<typeof _AddContractForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddContractForm),
        defaultValues: {
            identifier: '',
            company: '',
            telephone: '',
            calcMemId: '',
        }
    })

    const onSubmit = async (data: z.infer<typeof _AddContractForm>) => {
        startTransition(() => {
            void addRecord(data).then((result) => {
                if (result.success) form.reset();
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Contrato criado com sucesso" : "Erro ao criar o contrato"
                })
            })
        })
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Novo Contrato</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="identifier"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Identificador do Contrato</FormLabel>
                                    <FormControl>
                                        <Input icon="tag" placeholder="Identificador do Contrato" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o identificador deste contrato</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="company"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Empresa</FormLabel>
                                    <FormControl>
                                        <Input icon="source_environment" placeholder="Nome da Empresa" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o nome da empresa contratada</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="telephone"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Telefone</FormLabel>
                                    <FormControl>
                                        <Input icon="call" placeholder="Telefone da Empresa" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o telefone da empresa contratada</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="calcMemId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cálculo de Medição</FormLabel>
                                    <FormControl>
                                        <Select onValueChange={field.onChange} value={field.value} disabled={calcMems.length === 0}>
                                            <SelectTrigger icon="calculate">
                                                <SelectValue placeholder="Selecione um cálculo de medição" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Cálculo de Medição</SelectLabel>
                                                    {calcMems.map((calcMem) => {
                                                        return (
                                                            <SelectItem key={calcMem.value} value={calcMem.value}>{calcMem.label}</SelectItem>
                                                        )
                                                    })}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o cálculo de medição relacionado a este contrato.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="startDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Inicio do Contrato</FormLabel>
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
                                                    onSelect={(e) => { field.onChange(e); form.resetField('endDate') }}
                                                    disabled={(date) =>
                                                        date > new Date() || date < new Date("1900-01-01")
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </FormControl>
                                    <FormDescription>Informe a data de inicio do contrato.</FormDescription>
                                    <FormMessage />
                                </FormItem>


                            )}
                        />
                        <FormField
                            control={form.control}
                            name="endDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Termino do Contrato</FormLabel>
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
                                                        disabled={!form.getValues('startDate')}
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
                                                        date < form.getValues('startDate')
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </FormControl>
                                    <FormDescription>Informe a data de termino do contrato.</FormDescription>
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
                            className={cn(fontChakra.className, "bg-success hover:bg-success/60 text-white h-10 w-1/6 text-[14px] justify-center shadow-lg rounded-[10px] text-center")}>
                            Adicionar
                        </Button>
                    </div>
                </form>
            </Form>
        </>
    );

};
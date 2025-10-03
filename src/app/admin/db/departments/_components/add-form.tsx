"use client";

import { zodResolver } from "@hookform/resolvers/zod";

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

import { _AddDepartmentForm } from "@/prisma/zod";

import { addRecord } from "@/actions/department";



const AddForm = () => {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()

    const form = useForm<z.infer<typeof _AddDepartmentForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddDepartmentForm),
        defaultValues: {
            name: '',
            initials: '',
            cc: '',
        }
    })

    const onSubmit = async (data: z.infer<typeof _AddDepartmentForm>) => {
        startTransition(() => {
            void addRecord(data).then((result) => {
                if (result.success) form.reset();
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Departamento criado com sucesso" : "Erro ao criar o departamento"
                })
            })
        })
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Novo Departamento</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="initials"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-1">
                                    <FormLabel>Iniciais</FormLabel>
                                    <FormControl>
                                        <Input icon="abc" placeholder="Iniciais" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe as iniciais para este departamento</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="cc"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-2">
                                    <FormLabel>Centro de Custo</FormLabel>
                                    <FormControl>
                                        <Input icon="groups_2" placeholder="Centro de Custo" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o centro de custo para este departamento</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Nome do Departamento</FormLabel>
                                    <FormControl>
                                        <Input icon="groups_2" placeholder="Nome do Departamento" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o nome para este departamento</FormDescription>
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


export default AddForm;
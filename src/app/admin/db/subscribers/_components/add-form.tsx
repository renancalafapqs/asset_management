"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _AddSubscriberForm } from "@/prisma/zod";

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
import { addRecord } from "@/actions/subscriber";
import { getCustomerId } from "@/actions/customer";
import { uuid } from 'uuidv4';



const AddForm = () => {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()

    const form = useForm<z.infer<typeof _AddSubscriberForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddSubscriberForm),
        defaultValues: {
            name: '',
            email: '',
            office: '',
        }
    })

    const onSubmit = async (data: z.infer<typeof _AddSubscriberForm>) => {
        const customerId = await getCustomerId();
        if (!customerId) return;

        const providerId = uuid();
        data.customerId = customerId;
        data.providerId = providerId;

        startTransition(() => {
            void addRecord(data).then((result) => {
                if (result.success) form.reset();
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Assinante criado com sucesso" : "Erro ao criar um assinante"
                })
            })
        })
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Novo Assinante</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-4 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-4">
                                    <FormLabel>Nome Completo</FormLabel>
                                    <FormControl>
                                        <Input icon="person" placeholder="Nome Completo" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o nome completo do assinante</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-2">
                                    <FormLabel>E-mail</FormLabel>
                                    <FormControl>
                                        <Input icon="mail" placeholder="Endereço de e-mail" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o e-mail do assinante</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        
                        <FormField
                            control={form.control}
                            name="office"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-2">
                                    <FormLabel>Cargo</FormLabel>
                                    <FormControl>
                                        <Input icon="badge" placeholder="Cargo/Função" value={field.value} onChange={field.onChange} />
                                    </FormControl>
                                    <FormDescription>Informe o cargo/função do assinante</FormDescription>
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
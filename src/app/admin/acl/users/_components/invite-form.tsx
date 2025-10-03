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

import MultipleSelector, { type Option } from "@/components/ui/multiple-selector";

import { Input } from "@/components/ui/input";
import { z } from "zod";

import { Button } from "@/components/ui/button"

import React, { useTransition } from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { useToast } from "@/components/ui/use-toast"

import { _AddUserForm } from "@/prisma/zod";
import { addRecord } from "@/actions/user";

interface InviteFormProps {
    roles: Option[];
}

const InviteForm = ({ roles }: InviteFormProps) => {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()

    const form = useForm<z.infer<typeof _AddUserForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddUserForm),
        defaultValues: {
            name: '',
            email: '',
            roles: undefined,
        }
    })

    const onSubmit = async (data: z.infer<typeof _AddUserForm>) => {
        startTransition(() => {
            void addRecord(data).then((result) => {
                if (result.success) form.reset();
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Usuário foi convidado com sucesso" : "Erro ao convidar o usuário."
                })
            });
        })
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Convidar Usuário</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Nome Completo</FormLabel>
                                    <FormControl>
                                        <Input icon="abc" placeholder="Nome Completo" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o nome completo para este usuário</FormDescription>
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
                                        <Input icon="mail" placeholder="E-mail" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o e-mail para este usuário</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="roles"
                            render={({ field }) => {
                                return (
                                    <FormItem className="flex flex-col xl:col-span-5">
                                        <FormLabel>Funções de Usuários</FormLabel>
                                        <MultipleSelector
                                            value={field.value}
                                            onChange={field.onChange}
                                            disabled={roles.length === 0}
                                            options={roles}
                                            placeholder="Selecione as funções deste usuário"
                                            emptyIndicator={
                                                <p className="text-center text-sm leading-10 text-gray-600 dark:text-gray-400">
                                                    Não foram encontrados funções de usuários.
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
                            Convidar
                        </Button>
                    </div>
                </form>
            </Form>
        </>
    );

};


export default InviteForm;
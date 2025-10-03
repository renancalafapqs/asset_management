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

import React from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { useToast } from "@/components/ui/use-toast"

import { _AddRoleForm } from "@/prisma/zod";
import { addRecord } from "@/actions/role";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import type { SidebarGroup } from "@/lib";
import { Separator } from "@/components/ui/separator";


const AddForm = ({ sidebarGroups }: { sidebarGroups: SidebarGroup[] }) => {
    const [routes, setRoutes] = React.useState<string[]>([]);
    const [isPending, startTransition] = React.useTransition();
    const { toast } = useToast()
    const listRoutes = sidebarGroups.flatMap(group => group.items.flatMap(item => item.href));

    const form = useForm<z.infer<typeof _AddRoleForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddRoleForm),
        defaultValues: {
            name: '',
            description: '',
            routes: [],
        }
    })

    const handleRemove = (idx: number) => {
        setRoutes(prev => {
            const newRoutes = [...prev];
            newRoutes.splice(idx, 1);
            return newRoutes;
        })
    }

    const onSubmit = async (data: z.infer<typeof _AddRoleForm>) => {
        startTransition(() => {
            void addRecord(data).then((result) => {
                if (result.success) form.reset(); setRoutes([]);
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Departamento criado com sucesso" : "Erro ao criar o departamento"
                })
            })
        })
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Nova Função de Usuário</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-1">
                                    <FormLabel>Nome da Função</FormLabel>
                                    <FormControl>
                                        <Input icon="abc" placeholder="Nome da Função" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o nome para essa função de usuário</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-2">
                                    <FormLabel>Descrição</FormLabel>
                                    <FormControl>
                                        <Input icon="abc" placeholder="Descrição" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe uma descrição para essa função de usuário</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="routes"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3 border-2 rounded-xl border-foreground/10 p-10">
                                    <div className="flex flex-row justify-between mb-6">
                                        <FormLabel>Rotas {routes.length > 0 ? 'Selecionadas' : ''}</FormLabel>
                                    </div>
                                    <div className="w-full h-full px-2">
                                        {routes.map((route, idx) => (
                                            <div key={idx} className="flex flex-row justify-between mb-2">
                                                <p>{route}</p>
                                                <Button type="button" variant="outline" onClick={() => handleRemove(idx)}>Remover</Button>
                                            </div>
                                        ))}

                                        <Separator className="my-4" />
                                        <FormControl>
                                            <Select onValueChange={v => { setRoutes(prev => [...prev, v]); form.setValue('routes', routes) }}>
                                                <SelectTrigger icon="contract">
                                                    <SelectValue placeholder="Selecione uma rota" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>Rota</SelectLabel>
                                                        {listRoutes.map((route, k) => {
                                                            return <SelectItem key={k} value={route}>{route}</SelectItem>
                                                        })}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <FormDescription>Informe as rotas e métodos permitidos para essa função de usuário.</FormDescription>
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
            </Form >
        </>
    );

};

export default AddForm;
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

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"


import { Input } from "@/components/ui/input";
import { z } from "zod";
import { Button } from "@/components/ui/button"

import React, { useTransition } from 'react';
import { cn } from "@/lib/utils";
import { fontAlata } from "@/lib/fonts";
import { _AddBuildingForm, _AddRoomForm } from "@/prisma/zod";
import Icon from "@/components/ui/icon";
import { addBuilding, addRoom } from "@/actions/locale";
import type { Option } from "@/components/ui/multiple-selector";
import { Select, SelectContent, SelectGroup, SelectLabel, SelectTrigger, SelectItem, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast"
import { Textarea } from "@/components/ui/textarea";


export const AddBuildingForm = () => {
    const [open, setOpen] = React.useState(false);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()


    const form = useForm<z.infer<typeof _AddBuildingForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddBuildingForm),
        defaultValues: {
            name: '',
        },
    })

    const onSubmit = async (data: z.infer<typeof _AddBuildingForm>) => {
        startTransition(() => {
            void addBuilding(data).then((result) => {
                if (result.success) form.reset();
                setOpen(false)
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Prédio criado com sucesso" : "Erro ao criar o prédio"
                })
            })
        })
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="success">
                    Incluir Prédio
                </Button>
            </DialogTrigger>
            <DialogContent className="border-none shadow-xl">
                <DialogHeader>
                    <div className="flex flex-row justify-start items-center">
                        <Icon className="h-6 w-6 mr-4">domain</Icon>
                        <h1 className={cn(fontAlata.className, "text-[24px]")}>Novo Prédio</h1>
                        <hr className="text-foreground/20 pb-2 mt-3" />
                    </div>
                </DialogHeader>
                <div>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                            <div className="grid grid-cols-1 gap-5 w-full rounded-[15px] p-5 mt-5">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nome do Prédio</FormLabel>
                                            <FormControl>
                                                <Input icon="domain" placeholder="Nome do Prédio" {...field} />
                                            </FormControl>
                                            <FormDescription>Informe o nome do prédio para esta localização.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="lat"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Latitude</FormLabel>
                                            <FormControl>
                                                <Input icon="flag" placeholder="Ex: -8.32123123" {...field} type="number" />
                                            </FormControl>
                                            <FormDescription>Informe a latitude para esta localização.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="lng"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Longitude</FormLabel>
                                            <FormControl>
                                                <Input icon="flag" placeholder="Ex: -8.93493812" {...field} type="number" />
                                            </FormControl>
                                            <FormDescription>Informe a longitude para esta localização.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <hr className="text-foreground/20 pb-2 mt-5" />
                            <div className="flex justify-end gap-3">
                                <DialogClose asChild>
                                    <Button
                                        variant='outline'>
                                        Fechar
                                    </Button>
                                </DialogClose>
                                <Button
                                    type="submit"
                                    variant='success'
                                    disabled={isPending}>
                                    Adicionar
                                </Button>

                            </div>
                        </form>
                    </Form>
                </div>
            </DialogContent>
        </Dialog >
    );

};

export const AddRoomForm = ({ buildings }: { buildings: Option[] }) => {
    const [open, setOpen] = React.useState(false);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()


    const form = useForm<z.infer<typeof _AddRoomForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddRoomForm)
    })

    const onSubmit = async (data: z.infer<typeof _AddRoomForm>) => {
        startTransition(() => {
            void addRoom(data).then((result) => {
                if (result.success) form.reset();
                setOpen(false)
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Sala criada com sucesso" : "Erro ao criar a sala"
                })
            })
        })
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="success">
                    Incluir Sala
                </Button>
            </DialogTrigger>
            <DialogContent className="border-none shadow-xl">
                <DialogHeader>
                    <div className="flex flex-row justify-start items-center">
                        <Icon className="h-6 w-6 mr-4">view_cozy</Icon>
                        <h1 className={cn(fontAlata.className, "text-[24px]")}>Nova Sala</h1>
                        <hr className="text-foreground/20 pb-2 mt-3" />
                    </div>
                </DialogHeader>
                <div>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                            <div className="grid grid-cols-1 gap-5 w-full rounded-[15px] p-5 mt-5">
                                <FormField
                                    control={form.control}
                                    name="buildingId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Prédio</FormLabel>
                                            <FormControl>
                                                <Select onValueChange={field.onChange} value={field.value}>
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
                                            <FormDescription>Informe um prédio desta sala.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nome da Sala</FormLabel>
                                            <FormControl>
                                                <Input icon="view_cozy" placeholder="Nome da Sala" {...field} />
                                            </FormControl>
                                            <FormDescription>Informe o nome da sala para esta localização.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="instructions"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Instruções</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="Digite aqui as instruções..." {...field} rows={10} />
                                            </FormControl>
                                            <FormDescription>Informe a instruções para chegar na sala.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <hr className="text-foreground/20 pb-2 mt-5" />
                            <div className="flex justify-end gap-3">
                                <DialogClose asChild>
                                    <Button
                                        variant='outline'>
                                        Fechar
                                    </Button>
                                </DialogClose>
                                <Button
                                    type="submit"
                                    variant='success'
                                    disabled={isPending}>
                                    Adicionar
                                </Button>

                            </div>
                        </form>
                    </Form>
                </div>
            </DialogContent>
        </Dialog>
    );

};
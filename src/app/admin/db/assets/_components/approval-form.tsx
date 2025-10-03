"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AddAssetModelForm } from "@/prisma/zod";

import { useForm } from "react-hook-form";

import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";

import { type Option } from '@/components/ui/multiple-selector';

import { getAllContractItemsByContract } from "@/actions/contractitem";
import { addRecord } from "@/actions/assetmodel";

import { Input } from "@/components/ui/input";
import { z } from "zod";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"


import { Button } from "@/components/ui/button"

import React, { useEffect, useState, useTransition } from 'react';
import { cn } from "@/lib/utils";
import { fontAlata, fontChakra } from "@/lib/fonts";

import { useToast } from "@/components/ui/use-toast"

interface ApprovalFormProps {
    contracts: Option[]
}

const ApprovalForm = ({ contracts }: ApprovalFormProps) => {
    const [isPending, startTransition] = useTransition();
    const [contractItems, setContractItems] = useState<Option[]>([])
    const { toast } = useToast()

    const form = useForm<z.infer<typeof AddAssetModelForm>>({
        mode: 'onBlur',
        resolver: zodResolver(AddAssetModelForm),
        defaultValues: {
            brand: "",
            model: "",
            contractItemId: "",
            contractId: "",
            image: ""
        }
    })

    const selectedContract = form.watch('contractId')

    useEffect(() => {
        const fetchContractItems = async () => {
            const data = await getAllContractItemsByContract(selectedContract)
            setContractItems(data)
        }

        fetchContractItems()
    }, [selectedContract])


    const onSubmit = async (data: z.infer<typeof AddAssetModelForm>) => {
        startTransition(() => {
            void addRecord(data).then((result) => {
                if (result.success) form.reset();
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Homologação realizada com sucesso" : "Erro ao homologar"
                })
            })
        })
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="flex flex-col gap-5">
                    <h1 className={cn(fontAlata.className, "text-[24px]")}>Homologação</h1>
                    <hr className="text-foreground/20 pb-2 mt-3" />
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="brand"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Marca</FormLabel>
                                    <FormControl>
                                        <Input icon="tag" placeholder="Marca" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe a marca que será homologada.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="model"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Modelo</FormLabel>
                                    <FormControl>
                                        <Input icon="fingerprint" placeholder="Modelo" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o modelo que será homologado.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="image"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL da Imagem</FormLabel>
                                    <FormControl>
                                        <Input icon="photo" placeholder="Ex: http://loremipsum.com/desktop.png" {...field} />
                                    </FormControl>
                                    <FormDescription>Informe o url da imagem do modelo.</FormDescription>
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
                                                    {contracts.map((contract) => {
                                                        return (
                                                            <SelectItem key={contract.value} value={contract.value}>{contract.label}</SelectItem>
                                                        );
                                                    })}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o contrato relacionado a este modelo.</FormDescription>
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
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger icon="category">
                                                <SelectValue placeholder="Selecione um item de contrato" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Item de Contrato</SelectLabel>
                                                    {contractItems.map((contractItem) => {
                                                        return (
                                                            <SelectItem key={contractItem.value} value={contractItem.value}>{contractItem.label}</SelectItem>
                                                        )
                                                    })}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o item de contrato relacionado a este modelo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="flex flex-col justify-end items-end">
                        <hr className="text-foreground/20 pb-2 mt-3 w-full" />
                        <Button
                            type="submit"
                            className={cn(fontChakra.className, "bg-success hover:bg-success/60 text-white h-10 w-1/3 xl:w-1/6 text-[14px] justify-center shadow-lg mt-5 rounded-[10px] text-center")}
                            disabled={isPending}
                        >
                            Adicionar
                        </Button>
                    </div>
                </div>
            </form>
        </Form>
    );
};


export default ApprovalForm;
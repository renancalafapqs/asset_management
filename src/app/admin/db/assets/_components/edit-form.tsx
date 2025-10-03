"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _AssetModel, _EditAssetForm } from "@/prisma/zod";

import { useForm } from "react-hook-form";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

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

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command"


import { Button } from "@/components/ui/button"
import { CalendarIcon, CaretSortIcon, CheckIcon } from "@radix-ui/react-icons"
import { format } from "date-fns"

import React, { useState, useTransition } from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { updRecord } from "@/actions/asset";

import Icon from "@/components/ui/icon";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast"
import { type AssetSelect, type AssetEdit } from "@/prisma/types";

interface EditAssetFormProps {
    asset: AssetEdit,
    assetList: AssetSelect[],
}

export function EditAssetForm({ asset, assetList }: EditAssetFormProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const [parentList] = useState<AssetSelect[]>(assetList);
    const [childrenList, setChildrenList] = useState<Option[]>(assetList.map(child => {
        return {
            id: child.id,
            label: child.identifier,
            value: child.id,
            disabled: asset.parentId == child.id
        }
    }));


    const form = useForm<z.infer<typeof _AssetModel>>({
        mode: "onBlur",
        resolver: zodResolver(_EditAssetForm),
        defaultValues: {
            identifier: asset.identifier,
            serialnumber: asset.serialnumber,
            childrens: asset.children.map(child => {
                return {
                    id: child.id,
                    label: child.identifier,
                    value: child.id,
                    disabled: false,
                }
            }),
            contractId: asset.contractId,
            contractItemId: asset.contractItemId,
            assetModelId: asset.assetModelId,
            parentId: asset.parentId,
            registeredIn: asset.registeredIn,
            details: asset.details,
        }
    })

    const handleSelectedParent = (value: string) => {
        // Definir o valor 'parentId' no formulário
        form.setValue('parentId', value ?? undefined);

        const childrens = form.getValues('childrens') ?? [];

        const updatedChildrens = childrens.filter((child) => child.id !== value);

        // Atualizar 'childrens' no formulário
        form.setValue('childrens', updatedChildrens);

        // Atualizar a lista de crianças para incluir o 'value' selecionado com 'disabled' true, se já estiver presente,
        // e desabilitar todos os outros itens
        setChildrenList(prevChildrenList =>
            prevChildrenList.map(child => ({
                ...child,
                disabled: child.id === value // Definir 'disabled' como true para o item correspondente ao valor selecionado
                    ? true
                    : false // Definir 'disabled' como false para todos os outros itens
            }))
        );
    };

    const onSubmit = async (data: z.infer<typeof _AssetModel>) => {
        startTransition(() => {
            void updRecord(asset.id, data).then((result) => {
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Ativo atualizado com sucesso" : "Erro ao atualizar o ativo"
                })
                return true;
            })
        });
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Edição de Ativo</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="identifier"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Identificador</FormLabel>
                                    <FormControl>
                                        <Input icon="tag" placeholder="Identificador" {...field} disabled={true} />
                                    </FormControl>
                                    <FormDescription>Informe o identificador único para este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="serialnumber"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Número de Série</FormLabel>
                                    <FormControl>
                                        <Input icon="fingerprint" placeholder="No de Série" {...field} disabled={true} />
                                    </FormControl>
                                    <FormDescription>Informe o número de série para este ativo.</FormDescription>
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
                                        <Select value={field.value} disabled={true}>
                                            <SelectTrigger icon="contract">
                                                <SelectValue placeholder="Selecione um contrato" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Contrato</SelectLabel>
                                                    <SelectItem key={asset.contract.id} value={asset.contract.id}>{asset.contract.identifier} | {asset.contract.company}</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o contrato relacionado a este ativo.</FormDescription>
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
                                        <Select value={field.value} disabled={true}>
                                            <SelectTrigger icon="category">
                                                <SelectValue placeholder="Selecione um item de contrato" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Item de Contrato</SelectLabel>
                                                    <SelectItem key={asset.contractItem.id} value={asset.contractItem.id}>{asset.contractItem.description}</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe o item de contrato relacionado a este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>

                            )}
                        />
                        <FormField
                            control={form.control}
                            name="assetModelId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Marca/Modelo</FormLabel>
                                    <FormControl>
                                        <Select value={field.value} disabled={true}>
                                            <SelectTrigger icon="computer">
                                                <SelectValue placeholder="Selecione uma marca/modelo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Marca/Modelo</SelectLabel>
                                                    <SelectItem key={asset.assetModel.id} value={asset.assetModel.id}>{asset.assetModel.brand} | {asset.assetModel.model}</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormDescription>Informe uma marca/modelo relacionado a este ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>

                            )}
                        />
                        <FormField
                            control={form.control}
                            name="registeredIn"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Data de Entrada</FormLabel>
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
                                                        disabled={true}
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
                                        </Popover>
                                    </FormControl>
                                    <FormDescription>Informe a data de entrada do ativo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />


                        <FormField
                            control={form.control}
                            name="parentId"
                            render={({ field }) => {
                                return (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>É dependente de:</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        disabled={parentList.length === 0}
                                                        variant="ghost"
                                                        className={cn(
                                                            "text-[14px] w-full justify-between border border-foreground/5 rounded-[15px] pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        <div className="flex flex-row justify-start items-center">
                                                            <Icon className="mr-2">emoji_people</Icon>
                                                            {field.value
                                                                ? parentList.find(
                                                                    (asset) => asset.id === field.value
                                                                )?.identifier
                                                                : "Selecione um ativo"}
                                                        </div>
                                                        <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="border-none p-0 h-[500px] rounded-[25px]" align="center" side="right">
                                                <Command className="shadow-lg border-none rounded-[15px]">
                                                    <CommandInput
                                                        placeholder="Selecione um ativo"
                                                        className="h-10 border-none my-1"
                                                    />
                                                    <CommandEmpty>Não foram encontrados ativos.</CommandEmpty>
                                                    <CommandGroup className="overflow-y-auto">
                                                        <CommandItem
                                                            value={''}
                                                            onSelect={() => { handleSelectedParent('') }}
                                                        >
                                                            <div className="flex flex-col justify-start gap-1">
                                                                <span>Não é dependente de nenhum ativo.</span>
                                                            </div>

                                                            <CheckIcon
                                                                className={cn(
                                                                    "ml-auto h-5 w-5",
                                                                    field.value === ''
                                                                        ? "opacity-100"
                                                                        : "opacity-0"
                                                                )}
                                                            />
                                                        </CommandItem>
                                                        {parentList && parentList.map((asset) => (
                                                            <CommandItem
                                                                value={asset.identifier}
                                                                key={asset.id}
                                                                onSelect={() => { handleSelectedParent(asset.id) }}
                                                            >
                                                                <div className="flex flex-col justify-start gap-1">
                                                                    <span>{asset.identifier}</span>
                                                                    <span className="flex justify-start items-center"><Icon className="text-[13px] mr-1">{asset.contractItem.icon}</Icon> {asset.contractItem.description}</span>
                                                                    <span>{asset.assetModel.brand} / {asset.assetModel.model}</span>
                                                                </div>

                                                                <CheckIcon
                                                                    className={cn(
                                                                        "ml-auto h-5 w-5",
                                                                        asset.id === field.value
                                                                            ? "opacity-100"
                                                                            : "opacity-0"
                                                                    )}
                                                                />
                                                            </CommandItem>
                                                        ))
                                                        }
                                                    </CommandGroup>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )
                            }}
                        />

                        <FormField
                            key={JSON.stringify(childrenList)}
                            control={form.control}
                            name="childrens"
                            render={({ field }) => {
                                return (
                                    <FormItem className="flex flex-col xl:col-span-2">
                                        <FormLabel>Dependentes:</FormLabel>
                                        <MultipleSelector
                                            value={field.value}
                                            onChange={field.onChange}
                                            disabled={childrenList.length === 0}
                                            options={childrenList}
                                            placeholder="Selecione os ativos dependentes"
                                            emptyIndicator={
                                                <p className="text-center text-sm leading-10 text-gray-600 dark:text-gray-400">
                                                    Não foram encontrados ativos.
                                                </p>
                                            }
                                        />
                                        <FormMessage />
                                    </FormItem>
                                )
                            }}
                        />
                        <FormField
                            control={form.control}
                            name="details"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Observações</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            placeholder="Digite as observações para este ativo."
                                            className="h-[150px] rounded-[10px] resize-none w-full"
                                            value={field.value ?? ''}
                                        />
                                    </FormControl>
                                    <FormDescription>Informe se houver algum detalhe sobre este ativo.</FormDescription>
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
                            {isPending ? "Atualizando..." : "Atualizar"}
                        </Button>
                    </div>
                </form>
            </Form >
        </>
    );

};
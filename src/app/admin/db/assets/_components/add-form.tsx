"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _AddAssetForm } from "@/prisma/zod";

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

import { getAllContractItemsByContract } from "@/actions/contractitem";
import { getAllAssetModelByContractItem } from "@/actions/assetmodel";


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


import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { CalendarIcon, CaretSortIcon, CheckIcon } from "@radix-ui/react-icons"
import { format } from "date-fns"

import React, { useState, useTransition } from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { addRecord } from "@/actions/asset";
import { getAllAssetsByContractOnlyStock } from "@/actions/asset";

import Icon from "@/components/ui/icon";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast"
import { AssetSelect } from "@/prisma/types";

interface AddAssetProps {
    contracts: Option[],
}

export function AddAssetForm({ contracts }: AddAssetProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()
    const [contractItems, setContractItems] = useState<Option[]>([])
    const [assetModels, setAssetModels] = useState<Option[]>([])
    const [assets, setAssets] = useState<AssetSelect[]>([])
    const [childrenList, setChildrenList] = useState<Option[]>([])

    const form = useForm<z.infer<typeof _AddAssetForm>>({
        mode: "onBlur",
        resolver: zodResolver(_AddAssetForm),
        defaultValues: {
            identifier: '',
            serialnumber: '',
            childrens: [],
            contractId: '',
            parentId: undefined,
        },
    })

    const handleSelectedContract = async (value: string) => {

        // Clean Form Values
        form.setValue('contractId', value)
        form.setValue('contractItemId', '')
        form.setValue('assetModelId', '')
        form.setValue('parentId', '')
        form.setValue('childrens', [])
        setContractItems([]);
        setAssetModels([]);
        setAssets([]);
        setChildrenList([]);

        const fetchContractItems = async () => {
            const data: Option[] = await getAllContractItemsByContract(value)
            setContractItems(data)
        }

        const fetchAssets = async () => {
            const data: AssetSelect[] = await getAllAssetsByContractOnlyStock(value)
            const childrenList: Option[] = data.filter((asset) => !asset.parentId).map((option) => {
                return {
                    id: option.id,
                    value: option.id,
                    label: option.identifier,
                    disabled: false,
                }
            });

            setChildrenList(childrenList);
            setAssets(data);
        }

        fetchContractItems();
        fetchAssets();
    }

    const handleSelectedContractItem = async (value: string) => {

        // Clean Form Values
        form.setValue('contractItemId', value)
        form.setValue('assetModelId', '')
        setAssetModels([]);

        const fetchAssetModels = async () => {
            const data = await getAllAssetModelByContractItem(form.getValues('contractItemId'))
            setAssetModels(data)
        }

        fetchAssetModels();

    }

    const handleSelectedParent = (value: string) => {
        // Definir o valor 'parentId' no formulário

        if (!value) form.resetField('parentId');
        else form.setValue('parentId', value);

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

    const onSubmit = async (data: z.infer<typeof _AddAssetForm>) => {
        startTransition(() => {
            void addRecord(data).then((result) => {
                if (result.success) form.reset();
                toast({
                    variant: result.success ? "success" : "destructive",
                    title: result.success ? "Ativo cadastrado com sucesso" : "Erro ao cadastrar o ativo"
                })
                return true;
            })
        });
    };

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Novo ativo</h1>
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
                                        <Input icon="tag" placeholder="Identificador" {...field} />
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
                                        <Input icon="fingerprint" placeholder="No de Série" {...field} />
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
                                        <Select onValueChange={(e) => { field.onChange(e); handleSelectedContract(e) }} value={field.value} disabled={contracts.length === 0}>
                                            <SelectTrigger icon="contract">
                                                <SelectValue placeholder="Selecione um contrato" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Contrato</SelectLabel>
                                                    {contracts.map((contract) => {
                                                        return (
                                                            <SelectItem key={contract.value} value={contract.value}>{contract.label}</SelectItem>
                                                        )
                                                    })}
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
                                        <Select onValueChange={(e) => { field.onChange(e); handleSelectedContractItem(e) }} value={field.value} disabled={contractItems.length === 0}>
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
                                        <Select onValueChange={field.onChange} value={field.value} disabled={assetModels.length === 0}>
                                            <SelectTrigger icon="computer">
                                                <SelectValue placeholder="Selecione uma marca/modelo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Marca/Modelo</SelectLabel>
                                                    {assetModels.map((assetModel) => {
                                                        return (
                                                            <SelectItem key={assetModel.value} value={assetModel.value}>{assetModel.label}</SelectItem>
                                                        )
                                                    })}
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
                                                    selected={new Date(field.value)}
                                                    onSelect={field.onChange}
                                                    disabled={(date) =>
                                                        date > new Date() || date < new Date("1900-01-01")
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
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
                                                        disabled={assets.length === 0}
                                                        variant="ghost"
                                                        className={cn(
                                                            "text-[14px] w-full justify-between border border-foreground/5 rounded-[15px] pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        <div className="flex flex-row justify-start items-center">
                                                            <Icon className="mr-2">emoji_people</Icon>
                                                            {field.value
                                                                ? assets.find(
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
                                                                    field.value === undefined
                                                                        ? "opacity-100"
                                                                        : "opacity-0"
                                                                )}
                                                            />
                                                        </CommandItem>
                                                        {assets && assets.map((asset) => (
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
                            {isPending ? "Salvando..." : "Salvar"}
                        </Button>
                    </div>
                </form>
            </Form >
        </>
    );

};
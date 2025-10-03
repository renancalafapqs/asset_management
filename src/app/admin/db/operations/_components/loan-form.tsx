"use client";

import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button"

import React, { useTransition, useState, useEffect } from 'react';
import { cn } from "@/lib/utils";
import { fontAlata, fontChakra } from "@/lib/fonts";
import Icon from "@/components/ui/icon";
import { useToast } from "@/components/ui/use-toast"

import { Checkbox } from "@/components/ui/checkbox";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

import { _LoanExchangeForm } from "@/prisma/zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loan } from "@/actions/exchange";
import { z } from "zod";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BoxIcon, CalendarIcon } from "@radix-ui/react-icons";
import { type Option } from "@/components/ui/multiple-selector";
import { Combobox, type ComboBoxItemType } from "@/components/ui/combobox";
import { searchTerms as SubscriberSearchTerms } from "@/actions/subscriber";
import { searchTerms as AssetSearchTerms } from "@/actions/asset";
import { searchTerms as LocalizationSearchTerms } from "@/actions/locale";
import { searchTerms as DepartmentSearchTerms } from "@/actions/department";
import { format, subDays } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { AssetSelect } from "@/prisma/types";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from 'next/navigation';
import { sendEmail } from "@/actions/term";
import { useSession } from "next-auth/react";

interface LoanFormProps {
    contracts: Option[];
}

export const LoanForm = ({ contracts }: LoanFormProps) => {
    const [isLoading, setLoading] = useState<boolean>(false);
    const [filteredAssets, setFilteredAssets] = useState<AssetSelect[]>([])
    const [selectedAssets, setSelectedAssets] = useState<AssetSelect[]>([])
    const [subscribers, setSubscribers] = useState<ComboBoxItemType[]>([])
    const [rooms, setRooms] = useState<ComboBoxItemType[]>([])
    const [departments, setDepartments] = useState<ComboBoxItemType[]>([])
    const [sumTotal, setTotal] = useState<number>(0);
    const [formattedSumTotal, setFormattedSumTotal] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dialogOpened, setDialogOpened] = useState(false);
    const [termId, setTermId] = useState<string | undefined>();

    const [isPending, startTransition] = useTransition();

    const { toast } = useToast();
    
    const { data } = useSession();

    const router = useRouter();

    const form = useForm<z.infer<typeof _LoanExchangeForm>>({
        mode: "onSubmit",
        resolver: zodResolver(_LoanExchangeForm),
        defaultValues: {
            issuerId: data?.user?.id,
            assets: []
        }
    })

    useEffect(() => {
        setFormattedSumTotal(new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(sumTotal));
    }, [sumTotal])

    const selectedContract = form.watch("contractId")

    useEffect(() => {
        setSelectedAssets([]);
        setFilteredAssets([]);
        setTotal(0);
    }, [selectedContract])

    const handleSubscriberSearchChanged = async (value: string) => {
        setLoading(true);
        const data = await SubscriberSearchTerms(value);
        setSubscribers(data);
        setLoading(false);

    }

    const handleLocalizationSearchChanged = async (value: string) => {
        const data = await LocalizationSearchTerms(value);
        setRooms(data);
    }

    const handleDepartmentSearchChanged = async (value: string) => {
        const data = await DepartmentSearchTerms(value);
        setDepartments(data);
    }

    const handleAssetSearchChanged = async (value: string) => {
        if (value.length > 3 && selectedContract) {
            const data = await AssetSearchTerms(value, selectedContract);
            setFilteredAssets(data);
        }
    }

    const onSubmit = async (data: z.infer<typeof _LoanExchangeForm>) => {
        setIsSubmitting(true);

        startTransition(async () => {
            try {
                const term = await loan(data).then((result) => {
                    if (result.success) form.reset();
                    toast({
                        variant: result.success ? "success" : "destructive",
                        title: result.success ? "Empréstimo realizado com sucesso" : "Erro ao realizar o empréstimo"
                    })

                    return result.termId;
                })

                if (term) {
                    toast({
                        title: "",
                        description: "Empréstimo enviado para aprovação"
                    })
                } else {
                    throw new Error('Não gerou o termo');
                }

                setTermId(term);
                setDialogOpened(true);
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: error as string
                })
            } finally {
                setIsSubmitting(false);
            }
        })
    };

    const combinedAssets = [
        ...selectedAssets,
        ...filteredAssets.filter(asset => !selectedAssets.some(selected => selected.id === asset.id))
    ];


    const handleCheckboxChange = (checked: string | boolean, item: AssetSelect) => {
        const itemValue = (item.contractItem.rv * 30) * item.contract.calcMem.managementPercent * item.contract.calcMem.adjustment;
        let newSelectedAssets: AssetSelect[];
        if (checked) {
            newSelectedAssets = [...selectedAssets, item];
            setTotal(prevTotal => prevTotal + itemValue);
        } else {
            newSelectedAssets = selectedAssets.filter(selected => selected.id !== item.id);
            setTotal(prevTotal => prevTotal - itemValue);
        }
        setSelectedAssets(newSelectedAssets);
        setTotal(newSelectedAssets.reduce((total, asset) => total + ((asset.contractItem.rv * 30) * asset.contract.calcMem.managementPercent * asset.contract.calcMem.adjustment), 0));
    };

    return (
        <Dialog open={dialogOpened} onOpenChange={setDialogOpened}>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-row justify-start items-center pl-2">
                            <Icon className="text-success text-[32px] mr-3">add</Icon>
                            <h1 className={cn(fontAlata.className, "text-[24px]")}>Novo Empréstimo</h1>
                        </div>
                        <hr className="text-foreground/20 pb-2 mt-3" />
                        <div className="grid grid-cols-1 xl:grid-cols-8 gap-5 w-full rounded-[15px] p-5 mt-5">
                            <h1 className="xl:col-span-8">Informações de Guardiões</h1>
                            <FormField
                                control={form.control}
                                name="contractId"
                                disabled={isLoading}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-2" >
                                        <FormLabel>Contrato</FormLabel>
                                        <FormControl>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <SelectTrigger icon="contract">
                                                    <SelectValue placeholder="Selecione um contrato" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>Contrato</SelectLabel>
                                                        {contracts.map(contract => (
                                                            <SelectItem key={contract.value} value={contract.value}>{contract.label}</SelectItem>
                                                        )
                                                        )}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormDescription>Informe o contrato relacionado a este empréstimo.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="subscriberId"
                                disabled={isLoading}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-3">
                                        <FormLabel>Responsável</FormLabel>
                                        <FormControl>
                                            <Combobox
                                                className='rounded-xl'
                                                icon="person"
                                                items={subscribers}
                                                selectItemMsg="Selecione um responsável"
                                                searchPlaceholder="Selecione um responsável"
                                                noResultsMsg="Nenhum responsável encontrado"
                                                onSearchChange={handleSubscriberSearchChanged}
                                                onSelect={field.onChange}
                                                value={field.value}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            Informe um responsável
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="departmentId"
                                disabled={isLoading}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-3">
                                        <FormLabel>Departamento:</FormLabel>
                                        <FormControl>

                                            <Combobox
                                                className='w-full rounded-xl'
                                                icon="groups"
                                                items={departments}
                                                selectItemMsg="Selecione um departamento"
                                                searchPlaceholder="Selecione um departamento"
                                                noResultsMsg="Nenhuma departamento encontrada"
                                                onSelect={field.onChange}
                                                onSearchChange={handleDepartmentSearchChanged}
                                                value={field.value}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            Informe um departamento
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <hr className="xl:col-span-8 text-foreground/20 my-5" />

                            <h1 className="xl:col-span-8">Informações dos Ativos</h1>

                            <FormField
                                control={form.control}
                                name="roomId"
                                disabled={isLoading}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-3">
                                        <FormLabel>Localização:</FormLabel>
                                        <FormControl>
                                            <Combobox
                                                className='w-full rounded-xl'
                                                icon="pin_drop"
                                                items={rooms}
                                                selectItemMsg="Selecione uma localização"
                                                searchPlaceholder="Selecione uma localização"
                                                noResultsMsg="Nenhuma localização encontrada"
                                                onSelect={field.onChange}
                                                onSearchChange={handleLocalizationSearchChanged}
                                                value={field.value}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            Informe uma localização
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="ticketId"
                                disabled={isLoading}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-2">
                                        <FormLabel>Ticket ID</FormLabel>
                                        <FormControl>
                                            <Input icon="chat_info" placeholder="Ticket ID" {...field} />
                                        </FormControl>
                                        <FormDescription>Informe o identificador do chamado.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="loanDate"
                                disabled={isLoading}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-3">
                                        <FormLabel>Data do Empréstimo</FormLabel>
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
                                                            date > new Date() || date < subDays(new Date(), 30)
                                                        }
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                        </FormControl>
                                        <FormDescription>Informe a data de empréstimo do(s) ativo(s).</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="assets"
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-8">
                                        <FormLabel>Quais ativos serão emprestados?</FormLabel>
                                        <FormControl>
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="border-none">
                                                        <TableHead colSpan={6} className="h-12 border-none">
                                                            <Input icon="search" placeholder="Pesquisar..." onChange={(e) => handleAssetSearchChanged(e?.target?.value)} />
                                                        </TableHead>
                                                    </TableRow>
                                                    <TableRow className="border-foreground/20">
                                                        <TableHead>
                                                            <BoxIcon />
                                                        </TableHead>
                                                        <TableHead className="text-center">ID</TableHead>
                                                        <TableHead className="text-center">No Série</TableHead>
                                                        <TableHead className="text-center">Item de Contrato</TableHead>
                                                        <TableHead className="text-center">Marca/Modelo</TableHead>
                                                        <TableHead className="text-right">CTM (30d)</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {(filteredAssets.length == 0 && selectedAssets.length == 0) || isLoading ? (
                                                        <TableRow>
                                                            <TableCell colSpan={6} className="text-center">
                                                                {isLoading ? 'Carregando...' : 'Não existem ativos baseada na sua pesquisa'}
                                                            </TableCell>
                                                        </TableRow>) : combinedAssets.map((item) => {

                                                            const totalValue = (item.contractItem.rv * 30) * item.contract.calcMem.managementPercent * item.contract.calcMem.adjustment;
                                                            const formattedTotal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalValue);

                                                            return (
                                                                <TableRow key={`row_${item.id}`} className="border-foreground/20">
                                                                    <TableCell className="text-center">
                                                                        <FormField
                                                                            key={item.id}
                                                                            control={form.control}
                                                                            name="assets"
                                                                            disabled={isLoading}
                                                                            render={({ field }) => {
                                                                                return (
                                                                                    <FormItem
                                                                                        key={item.id}
                                                                                        className="flex flex-row items-start space-x-3 space-y-0"
                                                                                    >
                                                                                        <FormControl>
                                                                                            <Checkbox
                                                                                                checked={field.value?.includes(item.id)}
                                                                                                onCheckedChange={(checked) => {
                                                                                                    handleCheckboxChange(checked, item);
                                                                                                    return checked
                                                                                                        ? field.onChange([...field.value, item.id])
                                                                                                        : field.onChange(
                                                                                                            field.value?.filter(
                                                                                                                (value) => value !== item.id
                                                                                                            )
                                                                                                        )
                                                                                                }}
                                                                                            />
                                                                                        </FormControl>
                                                                                    </FormItem>
                                                                                )
                                                                            }}
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell className="text-center">{item.identifier}</TableCell>
                                                                    <TableCell className="text-center">{item.serialnumber}</TableCell>
                                                                    <TableCell className="text-center">{item.contractItem.description}</TableCell>
                                                                    <TableCell className="text-center">{item.assetModel.brand} / {item.assetModel.model}</TableCell>
                                                                    <TableCell className="text-right">{formattedTotal}</TableCell>
                                                                </TableRow>
                                                            )
                                                        })}
                                                </TableBody>
                                                <TableFooter className="border-foreground/20">
                                                    <TableRow>
                                                        <TableCell colSpan={5} className="text-right">Total:</TableCell>
                                                        <TableCell className="text-right">
                                                            {formattedSumTotal}
                                                        </TableCell>
                                                    </TableRow>
                                                </TableFooter>
                                            </Table>
                                        </FormControl>
                                        <FormDescription>
                                            Informe um ou mais ativos.
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>

                                )}
                            />

                            <FormField
                                control={form.control}
                                name="details"
                                disabled={isLoading}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-8">
                                        <FormLabel>Observações:</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                className='w-full rounded-xl'
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            Se houver algum detalhe sobre esse empréstimo, informe aqui.
                                        </FormDescription>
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
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Você deseja enviar o termo para o e-mail do usuário?</DialogTitle>
                            <DialogDescription>
                                Essa ação não pode ser revertida e pode demorar alguns segundos.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                className={isSubmitting ? 'hidden' : ''}
                                onClick={() => {
                                    setIsSubmitting(true);
                                    router.back();
                                }}
                                disabled={isSubmitting}
                            >
                                Não enviar
                            </Button>
                            <Button
                                type="submit"
                                onClick={async () => {
                                    setIsSubmitting(true);
                                    if (termId) {
                                        const emailSent = await sendEmail(termId)
                                        if (emailSent) {
                                            toast({
                                                title: "Termo enviado com sucesso!",
                                                description: "O termo foi enviado para o usuário.",
                                            })
                                        } else {
                                            toast({
                                                title: "Erro ao enviar o termo!",
                                                description: "O termo não foi enviado para o usuário.",
                                                variant: "destructive",
                                            })
                                        }
                                        setTimeout(() => {
                                            router.back();
                                        }, 500)
                                    }
                                }}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? <Icon className="animate-spin">progress_activity</Icon> : 'Enviar Termo'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </form>
            </Form>
        </Dialog>
    );

};
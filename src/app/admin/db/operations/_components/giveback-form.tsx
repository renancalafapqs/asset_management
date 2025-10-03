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

import { _GiveBackExchangeForm } from "@/prisma/zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getAllExchangesBySubscriber, giveBack } from "@/actions/exchange";
import { searchTerms as SubscriberSearchTerms } from "@/actions/subscriber";
import { z } from "zod";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BoxIcon, CalendarIcon } from "@radix-ui/react-icons";
import { type Option } from "@/components/ui/multiple-selector";
import { Combobox, type ComboBoxItemType } from "@/components/ui/combobox";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

import { useRouter } from 'next/navigation';
import { sendEmail } from "@/actions/term";

import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";

import { type ExchangeCheckboxSelect } from "@/prisma/types";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "next-auth/react";

interface GiveBackFormProps {
    contracts: Option[];
}

export const GiveBackForm = ({ contracts }: GiveBackFormProps) => {
    const [isLoading, setLoading] = useState<boolean>(false);
    const [subscribers, setSubscribers] = useState<ComboBoxItemType[]>([])
    const [selectedExchanges, setSelectedExchanges] = useState<ExchangeCheckboxSelect[]>([])
    const [filteredExchanges, setFilteredExchanges] = useState<ExchangeCheckboxSelect[]>([])
    const [limitDate, setLimitDate] = useState<Date | undefined>();
    const [sumTotal, setTotal] = useState<number>(0);
    const [formattedSumTotal, setFormattedSumTotal] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dialogOpened, setDialogOpened] = useState(false);
    const [termId, setTermId] = useState<string | undefined>();

    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const { data } = useSession();

    const router = useRouter();

    const form = useForm<z.infer<typeof _GiveBackExchangeForm>>({
        mode: "onSubmit",
        resolver: zodResolver(_GiveBackExchangeForm),
        defaultValues: {
            issuerId: data?.user?.id,
            ticketId: '',
            exchanges: [],
            details: ''
        }
    })

    const selectedContract = form.watch("contractId")

    const handleChangeSubscriber = async (value: string) => {
        setLoading(true);
        setFilteredExchanges([]);
        setLimitDate(undefined);
        form.setValue('exchanges', []);
        setTotal(0);

        try {
            const data = await getAllExchangesBySubscriber(value, selectedContract);
            setFilteredExchanges(data);
            setTotal(data.reduce((total, item) => total + ((item.asset.contractItem.rv * 30) * item.asset.contract.calcMem.managementPercent * item.asset.contract.calcMem.adjustment), 0));
        } catch (error) {
            console.error("Erro ao buscar termos de pesquisa:", error);
        } finally {
            setLoading(false);
        }

    }


    const handleSubscriberSearchChanged = async (value: string) => {
        setLoading(true);
        try {
            const data = await SubscriberSearchTerms(value, "GiveBack");
            setSubscribers(data);
        } catch (error) {
            console.error("Erro ao buscar termos de pesquisa:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setFormattedSumTotal(new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(sumTotal));
    }, [sumTotal])

    const onSubmit = async (data: z.infer<typeof _GiveBackExchangeForm>) => {
        setIsSubmitting(true);
        console.log(data);

        startTransition(async () => {
            try {
                const term = await giveBack(data).then((result) => {
                    if (result.success) {
                        form.reset();
                        setSelectedExchanges([]);
                        setFilteredExchanges([]);
                    }
                    toast({
                        variant: result.success ? "success" : "destructive",
                        title: result.success ? "Devolução realizada com sucesso" : "Erro ao realizar a devolução"
                    })

                    return result.termId;
                })

                if (term) {
                    toast({
                        title: "",
                        description: "Devolução enviada para aprovação"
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


    const handleCheckboxChange = (checked: string | boolean, item: ExchangeCheckboxSelect) => {
        form.setValue('devDate', new Date())
        const itemValue = (item.asset.contractItem.rv * 30) * item.asset.contract.calcMem.managementPercent * item.asset.contract.calcMem.adjustment;
        let newSelectedExchanges: ExchangeCheckboxSelect[];

        if (checked) {
            newSelectedExchanges = [...selectedExchanges, item];
            setTotal(prevTotal => prevTotal + itemValue);
        } else {
            newSelectedExchanges = selectedExchanges.filter(selected => selected.id !== item.id);
            setTotal(prevTotal => prevTotal - itemValue);
        }

        // Obtém a maior data entre os itens selecionados
        const maxDate = newSelectedExchanges.reduce((max, current) => {
            const currentDate = new Date(current.loanDate).getTime();
            return currentDate > max ? currentDate : max;
        }, 0); // Começa com 0 para garantir que a primeira data seja sempre maior

        // Define a nova maior data como o novo limite de data
        setLimitDate(new Date(maxDate));

        // Atualiza as seleções de checkbox e o total
        setSelectedExchanges(newSelectedExchanges);
        setTotal(newSelectedExchanges.reduce((total, item) => total + ((item.asset.contractItem.rv * 30) * item.asset.contract.calcMem.managementPercent * item.asset.contract.calcMem.adjustment), 0));
    };

    return (
        <Dialog open={dialogOpened} onOpenChange={setDialogOpened}>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-row justify-start items-center pl-2">
                            <Icon className="text-danger text-[32px] mr-3">undo</Icon>
                            <h1 className={cn(fontAlata.className, "text-[24px]")}>Devolução</h1>
                        </div>
                        <hr className="text-foreground/20 pb-2 mt-3" />
                        <div className="grid grid-cols-1 xl:grid-cols-8 gap-5 w-full rounded-[15px] p-5 mt-5">
                            <h1 className="xl:col-span-8">Informações da Movimentação</h1>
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
                                                onSelect={(e) => { field.onChange(e); e && handleChangeSubscriber(e) }}
                                                value={field.value}
                                                disabled={!selectedContract}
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
                                name="ticketId"
                                disabled={isLoading}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-1">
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
                                name="devDate"
                                disabled={isLoading || !limitDate}
                                render={({ field }) => (
                                    <FormItem className="xl:col-span-2">
                                        <FormLabel>Data da Devolução</FormLabel>
                                        <FormControl>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant="ghost"
                                                            disabled={!limitDate}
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
                                                        disabled={(date) => {
                                                            if (!limitDate) return true;
                                                            return date > new Date() || date < limitDate
                                                        }}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                        </FormControl>
                                        <FormDescription>Informe a data de devolução do(s) ativo(s).</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <hr className="xl:col-span-8 text-foreground/20 my-5" />
                            <h1 className="xl:col-span-8">Informações dos Ativos</h1>

                            <div className="xl:col-span-8">
                                <Table className="xl:col-span-8">
                                    <TableHeader>
                                        <TableRow className="border-foreground/20">
                                            <TableHead>
                                                <BoxIcon />
                                            </TableHead>
                                            <TableHead className="text-center">ID</TableHead>
                                            <TableHead className="text-center">Data de Empréstimo</TableHead>
                                            <TableHead className="text-center">Item de Contrato</TableHead>
                                            <TableHead className="text-center">Marca/Modelo</TableHead>
                                            <TableHead className="text-right">CTM (30d)</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredExchanges.length == 0 || isLoading ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center">
                                                    {isLoading ? 'Carregando...' : 'Não existem movimentações cadastradas com as informações acima.'}
                                                </TableCell>
                                            </TableRow>) : filteredExchanges.map((item) => {

                                                const totalValue = (item.asset.contractItem.rv * 30) * item.asset.contract.calcMem.managementPercent * item.asset.contract.calcMem.adjustment;
                                                const formattedTotal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalValue);

                                                return (
                                                    <TableRow key={`row_${item.id}`} className="border-foreground/20">
                                                        <TableCell className="text-center">
                                                            <FormField
                                                                key={item.id}
                                                                control={form.control}
                                                                name="exchanges"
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
                                                        <TableCell className="text-center flex flex-col">
                                                            <span>{item.asset.identifier}</span>
                                                            <span className="text-foreground/40 text-[10px]">S/N: {item.asset.serialnumber}</span>
                                                        </TableCell>
                                                        <TableCell className="text-center">{format(item.loanDate, 'dd/MM/yyyy')}</TableCell>
                                                        <TableCell className="text-center">{item.asset.contractItem.description}</TableCell>
                                                        <TableCell className="text-center">{item.asset.assetModel.brand} / {item.asset.assetModel.model}</TableCell>
                                                        <TableCell className="text-right text-danger">- {formattedTotal}</TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                    </TableBody>
                                    <TableFooter className="border-foreground/20">
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-right">Total:</TableCell>
                                            <TableCell className="text-right text-danger">
                                                - {formattedSumTotal}
                                            </TableCell>
                                        </TableRow>
                                    </TableFooter>
                                </Table>
                            </div>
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
                                            Se houver algum detalhe sobre essa devolução, informe aqui.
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
                                className={cn(fontChakra.className, "bg-danger hover:bg-danger/60 text-white h-10 w-1/3 xl:w-1/6 text-[14px] justify-center shadow-lg mt-5 rounded-[10px] text-center")}
                                disabled={isPending}
                            >
                                Devolver
                            </Button>
                        </div>
                    </div>
                </form>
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
                                            variant: "success"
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
            </Form>
        </Dialog>
    );

};
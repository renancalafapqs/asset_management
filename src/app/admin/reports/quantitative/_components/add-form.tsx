"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { _addQuantitativeForm } from "@/prisma/zod";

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


import { z } from "zod";

import { Button } from "@/components/ui/button"

import React, { useTransition, useState, useRef } from 'react';

import { cn } from "@/lib/utils";

import { fontAlata, fontChakra } from "@/lib/fonts";

import { useToast } from "@/components/ui/use-toast"

// Dialog removed: results are now shown on a dedicated page

import { type Option } from "@/components/ui/multiple-selector";

import { useRouter } from "next/navigation";
import { addQuantitative } from "@/actions/report";
import { Checkbox } from "@/components/ui/checkbox";
import * as XLSX from "xlsx";

interface FormProps {
    departments: Option[],
}

type EquipmentDetail = {
    equipment: string;
    contractItem?: string;
    assetModel?: string;
    quantity: number;
};

type DepartmentReportRow = {
    departmentId: string;
    initials: string;
    department: string;
    totaldep: string;
    equipmentDetails: EquipmentDetail[];
};

export function AddForm({ departments }: FormProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast()
    // dialog state removed; results open on a dedicated page
    const [gridData, setGridData] = useState<DepartmentReportRow[]>([]);
    const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | null>(null);
    const [selectedEquipmentKey, setSelectedEquipmentKey] = useState<string | null>(null);
    const detailsContainerRef = useRef<HTMLDivElement | null>(null);

    const form = useForm<z.infer<typeof _addQuantitativeForm>>({
        mode: "onBlur",
        resolver: zodResolver(_addQuantitativeForm),
        defaultValues: {
            departmentIds: []
        }
    })


    const onSubmit = async (data: z.infer<typeof _addQuantitativeForm>) => {
        startTransition(async () => {
            try {
                const result = await addQuantitative(data);
                
                if (result.error) {
                    toast({
                        variant: "destructive",
                        title: result.error
                    });
                    return;
                }

                if (result.success && result.data) {
                    // result.data is always an array now
                    if (Array.isArray(result.data) && result.data.length > 0) {
                        // Store all data for display locally and navigate to report page
                        setGridData(result.data);
                        try {
                            // Save formatted data to sessionStorage so the new page can read it
                            sessionStorage.setItem(
                                "quantitativeReportData",
                                JSON.stringify(result.data)
                            );
                        } catch (e) {
                            console.warn("Could not save report to sessionStorage", e);
                        }

                        // Navigate to the result page which will read sessionStorage
                        router.push("/admin/reports/quantitative/result");
                    }
                }
            } catch (error) {
                console.error("Error submitting form:", error);
                toast({
                    variant: "destructive",
                    title: "Ocorreu um erro ao gerar o relatório"
                });
            }
        });
    };

    const equipmentRows = gridData.flatMap((item) =>
        item.equipmentDetails?.map((detail, idx) => ({
            departmentId: item.departmentId,
            initials: item.initials,
            department: item.department,
            equipment: detail.equipment,
            contractItem: detail.contractItem,
            assetModel: detail.assetModel,
            quantity: detail.quantity,
            _key: `${item.departmentId}-${idx}-${detail.equipment}`,
        })) ?? []
    );

    const handleExportXlsx = () => {
        try {
            if (gridData.length === 0) {
                toast({
                    variant: "destructive",
                    title: "Nenhum dado para exportar"
                });
                return;
            }

            const getColumnLetter = (colIndex: number): string => {
                let result = '';
                while (colIndex >= 0) {
                    result = String.fromCharCode(65 + (colIndex % 26)) + result;
                    colIndex = Math.floor(colIndex / 26) - 1;
                }
                return result;
            };

            const summaryHeaders = ["SIGLA", "DEPARTAMENTO", "TOTAL"];
            const summaryRows = gridData.map((item) => [
                item.initials,
                item.department,
                item.totaldep,
            ]);

            const worksheetData = [
                summaryHeaders,
                ...summaryRows,
            ];

            const workbook = XLSX.utils.book_new();
            const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

            const columnWidths = summaryHeaders.map((header, index) => {
                const maxContentLength = Math.max(
                    header.length,
                    ...summaryRows.map((row) =>
                        row[index] ? String(row[index]).length : 0
                    )
                );
                return { wch: Math.min(Math.max(maxContentLength + 2, 10), 50) };
            });

            worksheet["!cols"] = columnWidths;
            worksheet["!rows"] = [
                { hpt: 25, hpx: 25 },
            ];

            summaryHeaders.forEach((_, colIndex) => {
                const cellRef = getColumnLetter(colIndex) + '1';
                if (!worksheet[cellRef]) return;

                worksheet[cellRef].s = {
                    font: {
                        bold: true,
                        sz: 12,
                        color: { rgb: "FFFFFF" }
                    },
                    fill: {
                        fgColor: { rgb: "366092" }
                    },
                    alignment: {
                        horizontal: "center",
                        vertical: "center",
                        wrapText: true
                    },
                    border: {
                        top: { style: "thin", color: { rgb: "000000" } },
                        bottom: { style: "thin", color: { rgb: "000000" } },
                        left: { style: "thin", color: { rgb: "000000" } },
                        right: { style: "thin", color: { rgb: "000000" } }
                    }
                };
            });

            worksheet["!freeze"] = {
                xSplit: 0,
                ySplit: 1,
                topLeftCell: "A2",
                activePane: "bottomLeft",
                state: "frozen"
            };

            worksheet["!margins"] = {
                left: 0.7,
                right: 0.7,
                top: 0.75,
                bottom: 0.75,
                header: 0.3,
                footer: 0.3
            };

            XLSX.utils.book_append_sheet(workbook, worksheet, "Resumo");

            if (equipmentRows.length > 0) {
                const breakdownHeaders = ["SIGLA", "DEPARTAMENTO", "EQUIPAMENTO", "MODELO", "QUANTIDADE"];
                const breakdownData = [
                    breakdownHeaders,
                    ...equipmentRows.map((row) => [
                        row.initials,
                        row.department,
                        row.equipment,
                        row.assetModel ?? "",
                        row.quantity,
                    ]),
                ];

                const breakdownSheet = XLSX.utils.aoa_to_sheet(breakdownData);

                const breakdownColumnWidths = breakdownHeaders.map((header, index) => {
                    const maxContentLength = Math.max(
                        header.length,
                        ...equipmentRows.map((row) => {
                            const value = [row.initials, row.department, row.equipment, row.assetModel ?? "", row.quantity][index];
                            return value ? String(value).length : 0;
                        })
                    );
                    return { wch: Math.min(Math.max(maxContentLength + 2, 10), 60) };
                });

                breakdownSheet["!cols"] = breakdownColumnWidths;
                breakdownSheet["!rows"] = [
                    { hpt: 25, hpx: 25 },
                ];

                breakdownHeaders.forEach((_, colIndex) => {
                    const cellRef = getColumnLetter(colIndex) + '1';
                    if (!breakdownSheet[cellRef]) return;

                    breakdownSheet[cellRef].s = {
                        font: {
                            bold: true,
                            sz: 12,
                            color: { rgb: "FFFFFF" }
                        },
                        fill: {
                            fgColor: { rgb: "366092" }
                        },
                        alignment: {
                            horizontal: "center",
                            vertical: "center",
                            wrapText: true
                        },
                        border: {
                            top: { style: "thin", color: { rgb: "000000" } },
                            bottom: { style: "thin", color: { rgb: "000000" } },
                            left: { style: "thin", color: { rgb: "000000" } },
                            right: { style: "thin", color: { rgb: "000000" } }
                        }
                    };
                });

                breakdownSheet["!freeze"] = {
                    xSplit: 0,
                    ySplit: 1,
                    topLeftCell: "A2",
                    activePane: "bottomLeft",
                    state: "frozen"
                };

                breakdownSheet["!margins"] = {
                    left: 0.7,
                    right: 0.7,
                    top: 0.75,
                    bottom: 0.75,
                    header: 0.3,
                    footer: 0.3
                };

                XLSX.utils.book_append_sheet(workbook, breakdownSheet, "Detalhamento");
            }

            // Generate Excel file and download
            const timestamp = new Date().getTime();
            const fileName = `relatorio_quantitativo_${timestamp}.xlsx`;
            
            XLSX.writeFile(workbook, fileName);

            toast({
                variant: "success",
                title: "Arquivo Excel exportado com sucesso"
            });
        } catch (error) {
            console.error("Error exporting to Excel:", error);
            toast({
                variant: "destructive",
                title: "Erro ao exportar arquivo Excel"
            });
        }
    };

    const handleSelectDepartment = (deptId: string) => {
        setSelectedDepartmentId(deptId);
        const first = equipmentRows.find((r) => r.departmentId === deptId);
        if (first) {
            setSelectedEquipmentKey(first._key);
            // scroll into view after render
            setTimeout(() => {
                try {
                    const el = detailsContainerRef.current?.querySelector(`[data-equip-key="${first._key}"]`);
                    if (el && (el as HTMLElement).scrollIntoView) {
                        (el as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                } catch (e) {
                    // no-op
                }
            }, 120);
        } else {
            setSelectedEquipmentKey(null);
        }
    };

    const router = useRouter();
    const nTotal = gridData.reduce((sum, item) => sum + Number(item.totaldep || 0), 0);

    return (
        <>
            <h1 className={cn(fontAlata.className, "text-[24px]")}>Novo Relatório</h1>
            <hr className="text-foreground/20 pb-2 mt-3" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 w-full rounded-[15px] p-5 mt-5">
                        <FormField
                            control={form.control}
                            name="departmentIds"
                            render={({ field }) => (
                                <FormItem className="xl:col-span-3">
                                    <FormLabel>Departamento</FormLabel>
                                    <FormControl>
                                        <div className="border rounded-[15px] p-4 max-h-[420px] overflow-y-auto">
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2 p-2 hover:bg-accent rounded-sm">
                                                    <Checkbox
                                                        checked={departments.length > 0 && field.value.length === departments.length}
                                                        onCheckedChange={(checked) => {
                                                            if (checked) {
                                                                // Select all departments
                                                                field.onChange(departments.map(d => d.value));
                                                            } else {
                                                                // Deselect all
                                                                field.onChange([]);
                                                            }
                                                        }}
                                                    />
                                                    <label 
                                                        className="text-sm font-medium cursor-pointer flex-1"
                                                        onClick={() => {
                                                            const allSelected = departments.length > 0 && field.value.length === departments.length;
                                                            if (allSelected) {
                                                                field.onChange([]);
                                                            } else {
                                                                field.onChange(departments.map(d => d.value));
                                                            }
                                                        }}
                                                    >
                                                        Todos
                                                    </label>
                                                </div>
                                                {departments.map((option) => {
                                                    const isSelected = field.value.includes(option.value);
                                                    return (
                                                        <div key={option.value} className="flex items-center space-x-2 p-2 hover:bg-accent rounded-sm">
                                                            <Checkbox
                                                                checked={isSelected}
                                                                onCheckedChange={(checked) => {
                                                                    if (checked) {
                                                                        field.onChange([...field.value, option.value]);
                                                                    } else {
                                                                        field.onChange(field.value.filter((id) => id !== option.value));
                                                                    }
                                                                }}
                                                            />
                                                            <label 
                                                                className="text-sm font-medium cursor-pointer flex-1"
                                                                onClick={() => {
                                                                    const isSelected = field.value.includes(option.value);
                                                                    if (isSelected) {
                                                                        field.onChange(field.value.filter((id) => id !== option.value));
                                                                    } else {
                                                                        field.onChange([...field.value, option.value]);
                                                                    }
                                                                }}
                                                            >
                                                                {option.label}
                                                            </label>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </FormControl>
                                    <FormDescription>Selecione um ou mais departamentos</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />


                    </div>
                    <hr className="text-foreground/20 pb-2 mt-5" />
                    <div className="flex justify-end gap-5">
                        <Button
                            type="button"
                            disabled={isPending}
                            onClick={() => router.back()}
                            className={cn(fontChakra.className, "bg-outline hover:bg-outline/60 text-foreground h-10 w-1/6 text-[14px] justify-center shadow-lg rounded-[10px] text-center")}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isPending}
                            className={cn(fontChakra.className, "bg-success hover:bg-success/60 text-white h-10 w-1/6 text-[14px] justify-center shadow-lg rounded-[10px] text-center")}>
                            Gerar
                        </Button>
                    </div>
                </form>
            </Form>

        </>
    );

};
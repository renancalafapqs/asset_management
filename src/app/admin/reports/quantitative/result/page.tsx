"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { fontAlata, fontChakra } from "@/lib/fonts";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";

type EquipmentDetail = {
    equipment: string;
    contractItem?: string;
    assetModel?: string;
    contract?: string;
    quantity: number;
};

type DepartmentReportRow = {
    departmentId: string;
    initials: string;
    department: string;
    totaldep: string;
    equipmentDetails: EquipmentDetail[];
};

type EquipmentRow = {
    departmentId: string;
    initials: string;
    department: string;
    equipment: string;
    contractItem?: string;
    assetModel?: string;
    contract?: string;
    quantity: number;
    _key: string;
};

export default function QuantitativeResultPage() {
    const [data, setData] = useState<DepartmentReportRow[] | null>(null);
    const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | null>(null);
    const [selectedEquipmentKey, setSelectedEquipmentKey] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        try {
            const raw = sessionStorage.getItem("quantitativeReportData");
            if (!raw) {
                setData(null);
                return;
            }
            const parsed = JSON.parse(raw) as DepartmentReportRow[];
            setData(parsed);
            // Pre-select first department
            if (parsed.length > 0) {
                setSelectedDepartmentId(parsed[0].departmentId);
            }
        } catch (e) {
            console.error("Error reading report from sessionStorage", e);
            setData(null);
        }
    }, []);

    const equipmentRows: EquipmentRow[] = (data || []).flatMap((item) =>
        item.equipmentDetails?.map((detail, idx) => ({
            departmentId: item.departmentId,
            initials: item.initials,
            department: item.department,
            equipment: detail.equipment,
            contractItem: (detail as any).contractItem,
            assetModel: detail.assetModel,
            contract: (detail as any).contract,
            quantity: detail.quantity,
            _key: `${item.departmentId}-${idx}-${detail.equipment}`,
        })) ?? []
    );

    // Filter equipment by selected department
    const filteredEquipment = selectedDepartmentId
        ? equipmentRows.filter((row) => row.departmentId === selectedDepartmentId)
        : equipmentRows;

    // Get model details for selected equipment
    const selectedEquipmentDetails = selectedEquipmentKey
        ? equipmentRows.find((row) => row._key === selectedEquipmentKey)
        : null;

    const nTotal = (data || []).reduce((sum, item) => sum + Number(item.totaldep || 0), 0);

    const handleSelectDepartment = (deptId: string) => {
        setSelectedDepartmentId(deptId);
        // Auto-select first equipment of this department
        const firstEquip = equipmentRows.find((r) => r.departmentId === deptId);
        setSelectedEquipmentKey(firstEquip?._key ?? null);
    };

    const handleSelectEquipment = (key: string) => {
        setSelectedEquipmentKey(key);
    };

    const handleExport = () => {
        try {
            if (!data || data.length === 0) return;

            const summaryHeaders = ["SIGLA", "DEPARTAMENTO", "TOTAL"];
            const summaryRows = data.map((item) => [item.initials, item.department, item.totaldep]);

            const workbook = XLSX.utils.book_new();
            const wsSummary = XLSX.utils.aoa_to_sheet([summaryHeaders, ...summaryRows]);
            XLSX.utils.book_append_sheet(workbook, wsSummary, "Resumo");

            if (equipmentRows.length > 0) {
                const breakdownHeaders = ["SIGLA", "DEPARTAMENTO", "EQUIPAMENTO", "CONTRATO", "MODELO", "QUANTIDADE"];
                const breakdownData = [
                    breakdownHeaders,
                    ...equipmentRows.map((row) => [row.initials, row.department, row.equipment, row.contract ?? "", row.assetModel ?? "", row.quantity]),
                ];
                const wsBreakdown = XLSX.utils.aoa_to_sheet(breakdownData);
                XLSX.utils.book_append_sheet(workbook, wsBreakdown, "Detalhamento");
            }

            const timestamp = new Date().getTime();
            XLSX.writeFile(workbook, `relatorio_quantitativo_${timestamp}.xlsx`);
        } catch (e) {
            console.error(e);
        }
    };

    const clearAndBack = () => {
        try {
            sessionStorage.removeItem("quantitativeReportData");
        } catch (e) {}
        router.back();
    };

    if (!data) {
        return (
            <div className="p-6">
                <h1 className={cn(fontAlata.className, "text-[24px]")}>Relatório Quantitativo</h1>
                <p className="mt-4 text-muted-foreground">Nenhum relatório disponível. Gere um relatório antes.</p>
                <div className="mt-6">
                    <Button onClick={() => router.back()}>Voltar</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className={cn(fontAlata.className, "text-[24px]")}>Relatório Quantitativo</h1>
                    <p className="text-sm text-muted-foreground">Total de equipamentos: {nTotal}</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleExport} className={cn(fontChakra.className, "h-10")}>
                        Exportar Excel
                    </Button>
                    <Button variant="outline" onClick={clearAndBack} className={cn(fontChakra.className, "h-10")}>
                        Fechar
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-4">
                {/* Column 1: Departments */}
                <div className="col-span-12 md:col-span-4 lg:col-span-3">
                    <div className="bg-card rounded-lg p-4 shadow-sm h-full">
                        <h3 className="font-semibold mb-3">Departamentos</h3>
                        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
                            {(data || []).map((d) => {
                                const isSelected = selectedDepartmentId === d.departmentId;
                                return (
                                    <div
                                        key={d.departmentId}
                                        onClick={() => handleSelectDepartment(d.departmentId)}
                                        className={cn(
                                            "p-3 rounded cursor-pointer transition-colors",
                                            isSelected
                                                ? "bg-accent text-accent-foreground ring-1 ring-accent"
                                                : "hover:bg-accent/5 bg-muted/30"
                                        )}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div className="font-semibold">{d.initials}</div>
                                            <div className="text-sm font-medium">{d.totaldep}</div>
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-1">{d.department}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Column 2: Equipment Summary */}
                <div className="col-span-12 md:col-span-4 lg:col-span-3">
                    <div className="bg-card rounded-lg p-4 shadow-sm h-full">
                        <h3 className="font-semibold mb-3">Equipamentos</h3>
                        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
                            {filteredEquipment.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground text-sm">
                                    Nenhum equipamento disponível
                                </div>
                            ) : (
                                filteredEquipment.map((row) => {
                                    const isSelected = selectedEquipmentKey === row._key;
                                    return (
                                        <div
                                            key={row._key}
                                            onClick={() => handleSelectEquipment(row._key)}
                                            className={cn(
                                                "p-3 rounded cursor-pointer transition-colors",
                                                isSelected
                                                    ? "bg-accent text-accent-foreground ring-1 ring-accent"
                                                    : "hover:bg-accent/5 bg-muted/30"
                                            )}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <div className="font-semibold text-sm leading-tight">{row.equipment}</div>
                                                </div>
                                                <div className="text-sm font-medium ml-2">{row.quantity}</div>
                                            </div>
                                         {/*}   {row.contractItem && (
                                                <div className="text-xs text-muted-foreground mt-1">{row.contractItem}</div>
                                            )} */}
                                            {row.contract && (
                                                <div className="text-xs text-muted-foreground mt-1">{row.contract}</div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Column 3: Model Details */}
                <div className="col-span-12 md:col-span-4 lg:col-span-6">
                    <div className="bg-card rounded-lg p-4 shadow-sm h-full">
                        <h3 className="font-semibold mb-3">Detalhes do Modelo</h3>
                        {selectedEquipmentDetails ? (
                            <div className="max-h-[70vh] overflow-y-auto space-y-4">
                                <div className="border-b pb-3">
                                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Equipamento</div>
                                    <div className="font-medium">{selectedEquipmentDetails.equipment}</div>
                                </div>

                              {/*  <div className="border-b pb-3">
                                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Departamento</div>
                                    <div className="font-medium">{selectedEquipmentDetails.initials}</div>
                                    <div className="text-sm text-muted-foreground">{selectedEquipmentDetails.department}</div>
                                </div>  */}

                                {selectedEquipmentDetails.assetModel && (
                                    <div className="border-b pb-3">
                                        <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Modelo</div>
                                        <div className="font-medium">{selectedEquipmentDetails.assetModel}</div>
                                    </div>
                                )}

                          {/*       {selectedEquipmentDetails.contract && (
                                    <div className="border-b pb-3">
                                        <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Contrato</div>
                                        <div className="font-medium">{selectedEquipmentDetails.contract}</div>
                                    </div>
                                )}

                               {selectedEquipmentDetails.contractItem && (
                                    <div className="border-b pb-3">
                                        <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Item do Contrato</div>
                                        <div className="font-medium">{selectedEquipmentDetails.contractItem}</div>
                                    </div>
                                )}  */}

                                <div className="border-b pb-3">
                                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Quantidade</div>
                                    <div className="font-medium text-lg">{selectedEquipmentDetails.quantity}</div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12 text-muted-foreground">
                                Selecione um equipamento para ver os detalhes
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

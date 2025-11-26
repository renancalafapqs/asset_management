"use server";

import prisma from "@/prisma/db";
import { _addMeasurementForm, _addQuantitativeForm } from "@/prisma/zod";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { ReportData, ReportItem } from "@/prisma/types/report";

export const isUnique = async (data: any) => {
  // Calcular as datas de início e fim do mês
  const startDate = new Date(data.year, data.month - 1, 1);
  const endDate = new Date(data.year, data.month, 0); // Último dia do mês

  const existingRecord = await prisma.report.findFirst({
    where: {
      endDate: {
        gte: startDate,
        lte: endDate,
      },
      contractId: data.contractId,
      type: data.type,
    },
  });

  return !existingRecord;
};

export const clearReportsExpired = async () => {
  try {
    const reportsExpired = await prisma.report.findMany({
      where: {
        status: {
          in: ["PENDING", "FINISHED"],
        },
        createdAt: {
          lte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Data atual menos 7 dias
        },
      },
      select: {
        id: true,
      },
    });

    reportsExpired.length &&
      (await prisma.report.deleteMany({
        where: {
          id: { in: reportsExpired.map((report) => report.id) },
        },
      }));
  } catch (e) {
    return {
      error: "Ocorreu um erro ao limpar os relatórios",
    };
  }
};

export const addMeasurement = async (
  values: z.infer<typeof _addMeasurementForm>
) => {
  await clearReportsExpired();
  const validateFields = await _addMeasurementForm.safeParseAsync(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar o cadastro",
    };
  }

  const { data } = validateFields;

  const [month, year] = data.period.split("/").map(Number);

  const contract = await prisma.contract.findUnique({
    where: { id: data.contractId },
    include: { calcMem: true }, // Inclui o campo calcMem relacionado
  });

  if (!contract) {
    throw new Error("Contrato não encontrado.");
  }

  const startDate = new Date(year, month, contract.calcMem.closingDay);
  const endDate = new Date(year, month + 1, contract.calcMem.closingDay - 1);

  const result = await prisma.report.create({
    data: {
      status: "PENDING",
      contractId: data.contractId,
      name: data.name,
      description: data.description,
      startDate,
      endDate,
    },
  });

  revalidatePath("admin/reports/measurement");

  if (result) {
    const report = await calculateMeasurement(result.id, startDate, endDate, data.contractId);
    return {
      success: "Cadastro realizado com sucesso",
      id: result.id,
      data: report
    };
  }

  throw new Error("Ocorreu um erro ao realizar o cadastro");
};

const calculateMeasurement = async (
  reportId: string,
  startDate: Date,
  endDate: Date,
  contractId: string
) => {
  // Busca o contrato no banco de dados, incluindo as relações necessárias
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: {
      calcMem: {
        include: {
          progDiscount: {
            include: {
              progDiscount: true,
            },
          },
        },
      },
      contractItems: {
        include: {
          asset: true,
        },
      },
      exchange: {
        include: {
          subscriber: true,
          department: true,
          asset: {
            include: {
              assetModel: true,
            },
          },
        },
      },
    },
  });

  const report = await prisma.report.findUnique({
    where: { id: reportId },
  });

  // Verifica se o contrato foi encontrado
  if (!contract) {
    throw new Error("Contrato não encontrado.");
  }

  // Verifica se o relatório foi encontrado
  if (!report) {
    throw new Error("Relatório não encontrado.");
  }

  // Extrai informações importantes do contrato
  const { calcMem } = contract;
  const { adjustment, managementPercent, graceDaysPeriod } = calcMem;

  let totalValue = 0; // Variável para acumular o valor total do contrato
  const reportItems: ReportItem[] = []; // Lista para armazenar os itens do relatório

  // Função para calcular o percentual de desconto aplicável
  const calculateDiscountPercent = (
    loanDuration: number,
    firstLoanIn: Date | null
  ) => {
    if (!firstLoanIn || graceDaysPeriod === 0) return 0;
    const loanDurationFromFirstLoanIn =
      (new Date().getTime() - new Date(firstLoanIn).getTime()) /
      (1000 * 60 * 60 * 24); // Duração do empréstimo desde o primeiro empréstimo
    if (loanDurationFromFirstLoanIn <= graceDaysPeriod) return 0;
    return calcMem.progDiscount.reduce((maxDiscount, { progDiscount }) => {
      return loanDuration >= progDiscount.days
        ? progDiscount.percent
        : maxDiscount;
    }, 0);
  };

  // Itera sobre cada troca (exchange) do contrato
  for (const exchange of contract.exchange) {
    const { loanDate, devDate, asset } = exchange;
    // Verifica se a data de empréstimo e o asset são válidos e se a troca está dentro do período de medição
    if (loanDate > endDate || (devDate && devDate < startDate)) {
      continue;
    }
    const contractItem = await prisma.contractItem.findUnique({
      where: { id: asset.contractItemId },
    });

    // Verifica se o item do contrato foi encontrado
    if (!contractItem) continue;

    const { rv, discount } = contractItem;

    const effectiveLoanDate = loanDate < startDate ? startDate : loanDate;

    let effectiveDevDate = new Date(endDate);

    if (devDate && devDate < endDate) {
      effectiveDevDate = new Date(devDate);
    }

    const durationInMilliseconds =
      effectiveDevDate.getTime() - effectiveLoanDate.getTime();

    const loanDuration = durationInMilliseconds / (1000 * 60 * 60 * 24) + 1;

    const discountPercent = calculateDiscountPercent(
      loanDuration,
      asset.firstLoanIn
    );

    // Calcula o valor diário com base no RV e percentual de gestão, aplicando o desconto
    let dailyValue = rv + (rv * managementPercent) / 100;
    discount ? (dailyValue -= dailyValue * (discountPercent / 100)) : null; // Se o item de contrato permitir desconto, efetiva.
    const itemTotalValue = dailyValue * loanDuration; // Calcula o valor total do item
    totalValue += itemTotalValue; // Acumula o valor total

    // Adiciona o item ao relatório
    reportItems.push({
      assetId: asset.id,
      exchangeId: exchange.id,
      identifier: asset.identifier,
      serialNumber: asset.serialnumber,
      assetModelId: asset.assetModelId,
      assetModel: asset.assetModel.brand + " / " + asset.assetModel.model,
      contractItemId: contractItem.id,
      contractItem: contractItem.description,
      vl: dailyValue,
      days: loanDuration,
      total: itemTotalValue,
      loanDate: effectiveLoanDate,
      giveBackDate: effectiveDevDate,
      departmentId: exchange.departmentId,
      department:
        exchange.department.initials +
        " | " +
        exchange.department.name +
        " | " +
        exchange.department.cc,
      subscriberId: exchange.subscriberId,
      subscriber: exchange.subscriber.name,
    });
  }

  totalValue += totalValue * (adjustment / 100); // Aplica o ajuste ao valor total

  // Cria o objeto ReportData
  const reportData: ReportData = {
    items: reportItems,
    contractId: contract.id,
    contract: contract.identifier + " | " + contract.company,
    adjustment: adjustment,
    management: managementPercent,
    calcMemId: calcMem.id,
    calcMem: calcMem.name,
    reportId: reportId,
    report: report.name, // Pode ser preenchido posteriormente
    startDate: startDate,
    endDate: endDate,
    total: totalValue,
  };

  const updatedReport = await prisma.report.update({
    where: {
      id: report.id,
    },
    data: {
      data: JSON.stringify(reportData),
      status: "DRAFT",
    },
  });

  return reportData;
};

export const setFinished = async (reportId: string) => {
  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) throw new Error("Relatório não encontrado");

  // Check if not exists same startDate and endDate and ContractId
  const exists = await prisma.report.findFirst({
    where: {
      endDate: report.endDate,
      startDate: report.startDate,
      contractId: report.contractId,
      status: "FINISHED",
      NOT: { id: reportId },
    },
  });

  if (exists) {
    return {
      error: "Já existe um relatório para o mesmo período e contrato",
    };
  }

  revalidatePath("admin/reports/measurement");

  return await prisma.report.update({
    where: { id: reportId },
    data: { status: "FINISHED" },
  });
};

export const getJson = async (reportId: string) => {
  const report = await prisma.report.findUnique({
    where: { id: reportId },
  });

  if (!report) throw new Error("Relatório não encontrado");

  return report.data;
};

export const addQuantitative = async (
  values: z.infer<typeof _addQuantitativeForm>
) => {
  const validateFields = await _addQuantitativeForm.safeParseAsync(values);

  if (!validateFields.success) {
    return {
      error: "Ocorreu um erro ao realizar a consulta",
    };
  }

  const { data } = validateFields;

  try {
    const exchanges = await prisma.exchange.findMany({
      where: {
        status: "ACTIVE",
        ...(data.departmentIds && data.departmentIds.length > 0
          ? { departmentId: { in: data.departmentIds } }
          : {}),
      },
      select: {
        departmentId: true,
        department: {
          select: {
            initials: true,
            cc: true,
            name: true,
          },
        },
        contract: {
          select: {
            identifier: true,
            company: true,
            status: true,
          },
        },
        asset: {
          select: {
            contractItem: {
              select: {
                description: true,
              },
            },
            assetModel: {
              select: {
                brand: true,
                model: true,
              },
            },
          },
        },
      },
    });

    if (exchanges.length === 0) {
      return {
        error: "Nenhum dado encontrado para os departamentos selecionados",
      };
    }

    type EquipmentAccumulator = {
      equipment: string;
      contractItem?: string;
      assetModel?: string;
      contract?: string;
      quantity: number;
    };

    const departmentMap = new Map<
      string,
      {
        departmentId: string;
        initials: string;
        department: string;
        totaldep: number;
        equipmentDetailsMap: Map<string, EquipmentAccumulator>;
      }
    >();

    exchanges.forEach((exchange) => {
      const department = exchange.department;
      if (!department) {
        return;
      }

      const contractItemDescription =
        exchange.asset?.contractItem?.description?.trim();
      const assetModelName = [
        exchange.asset?.assetModel?.brand?.trim(),
        exchange.asset?.assetModel?.model?.trim(),
      ]
        .filter(Boolean)
        .join(" ");

      const contractInfo = exchange.contract
        ? [exchange.contract.identifier, exchange.contract.company, `(${exchange.contract.status})`]
            .filter(Boolean)
            .join(" - ")
        : "";

      const equipmentLabel =
        contractItemDescription ||
        assetModelName ||
        "Equipamento não identificado";

      const departmentEntry = departmentMap.get(exchange.departmentId);
      const equipmentKey = `${equipmentLabel}::${
        contractItemDescription ?? ""
      }::${assetModelName ?? ""}::${contractInfo}`;

      if (!departmentEntry) {
        const equipmentDetailsMap = new Map<string, EquipmentAccumulator>();
        equipmentDetailsMap.set(equipmentKey, {
          equipment: equipmentLabel,
          contractItem: contractItemDescription,
          assetModel: assetModelName || undefined,
          contract: contractInfo || undefined,
          quantity: 1,
        });

        departmentMap.set(exchange.departmentId, {
          departmentId: exchange.departmentId,
          initials: department.initials,
          department: `${department.cc} - ${department.name}`,
          totaldep: 1,
          equipmentDetailsMap,
        });

        return;
      }

      departmentEntry.totaldep += 1;

      const equipmentAccumulator =
        departmentEntry.equipmentDetailsMap.get(equipmentKey);

      if (equipmentAccumulator) {
        equipmentAccumulator.quantity += 1;
      } else {
        departmentEntry.equipmentDetailsMap.set(equipmentKey, {
          equipment: equipmentLabel,
          contractItem: contractItemDescription,
          assetModel: assetModelName || undefined,
          contract: contractInfo || undefined,
          quantity: 1,
        });
      }
    });

    const formattedData = Array.from(departmentMap.values())
      .map((item) => ({
        departmentId: item.departmentId,
        initials: item.initials,
        department: item.department,
        totaldep: item.totaldep.toString(),
        equipmentDetails: Array.from(item.equipmentDetailsMap.values()).sort(
          (a, b) => b.quantity - a.quantity
        ),
      }))
      .sort((a, b) => a.initials.localeCompare(b.initials));

    if (formattedData.length === 0) {
      return {
        error: "Nenhum dado encontrado para os departamentos selecionados",
      };
    }

    return {
      success: "Consulta realizada com sucesso",
      data: formattedData,
    };
  } catch (error) {
    console.error("Error in addQuantitative:", error);
    return {
      error: "Ocorreu um erro ao realizar a consulta",
    };
  }
};
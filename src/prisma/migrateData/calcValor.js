// Importar o Prisma Client
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');


// Criar uma instância do Prisma Client
const prisma = new PrismaClient();


async function calcularValorContrato(contractId, startDate, endDate) {
    // Recupera o contrato, calcMem, e as exchanges relacionadas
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
                    asset: true,
                },
            },
        },
    });

    console.log(contract);

    if (!contract) {
        throw new Error("Contrato não encontrado.");
    }

    const { calcMem } = contract;
    const { adjustment, managementPercent, graceDaysPeriod } = calcMem;

    const initialDate = contract.startDate;

    // Calcula a diferença de dias entre initialDate e endDate
    const daysSinceInitialDate = (new Date(endDate).getTime() - new Date(initialDate).getTime()) / (1000 * 60 * 60 * 24);

    let totalValue = 0;

    for (const exchange of contract.exchange) {
        console.log(exchange);

        const { loanDate, devDate, asset } = exchange;

        if (!loanDate || !asset) continue; // Verifica se loanDate e asset são válidos

        if (loanDate <= endDate && (!devDate || devDate >= startDate)) {
            const contractItem = await prisma.contractItem.findUnique({
                where: { id: asset.contractItemId },
            });

            if (contractItem) {
                const { rv, gracePeriod, discount } = contractItem;

                // Calcula a duração do empréstimo dentro do período de medição
                const effectiveLoanDate = loanDate < startDate ? startDate : loanDate;
                const effectiveDevDate = !devDate || devDate > endDate ? endDate : devDate;
                const loanDuration = (effectiveDevDate.getTime() - effectiveLoanDate.getTime()) / (1000 * 60 * 60 * 24) + 1; // duração do empréstimo em dias
                console.log(effectiveDevDate);
                console.log(effectiveLoanDate);
                
                let discountPercent = 0;
                if (discount && (daysSinceInitialDate > graceDaysPeriod || !gracePeriod)) {
                    for (const progDiscount of calcMem.progDiscount) {
                        if (loanDuration >= progDiscount.progDiscount.days) {
                            discountPercent = progDiscount.progDiscount.percent;
                        }
                    }
                }

                console.log(discountPercent);

                let dailyValue = rv * (1 - (discountPercent / 100)); // Aplica o desconto ao valor diário
                totalValue += dailyValue * loanDuration;
                console.log(dailyValue);
                console.log(loanDuration);
                console.log(dailyValue * loanDuration);
            }
        }
    }

    console.log(totalValue);

    totalValue *= (1 + (managementPercent / 100)) * (1 + (adjustment / 100));

    console.log(totalValue);
    
    return totalValue;
}

async function gerarJSON(contractId, startDate, endDate) {
    try {
        const contratoInfo = await calcularValorContrato(contractId, startDate, endDate);
        const json = JSON.stringify(contratoInfo, null, 2);
        // Escrever o mapeamento em um arquivo JSON
        fs.writeFileSync('resultado.json', json);
    } catch (error) {
        console.error('Erro ao gerar JSON:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

// Exemplo de uso:
const contractId = 'clwkjtlp80004oamjqrmpe50q';
const startDate = new Date('2024-04-21');
const endDate = new Date('2024-05-20');

gerarJSON(contractId, startDate, endDate)
    .then(json => console.log('JSON gerado:', json))
    .catch(error => console.error('Erro ao gerar JSON:', error));
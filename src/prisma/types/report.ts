export interface ReportItem {
    assetId: string;
    exchangeId: string;
    identifier: string;
    serialNumber: string;
    assetModelId: string;
    assetModel: string;
    contractItemId: string;
    contractItem: string;
    vl: number;
    days: number;
    total: number;
    loanDate: Date;
    giveBackDate: Date;
    departmentId: string;
    department: string;
    subscriberId: string;
    subscriber: string;
}

export interface ReportData {
    items: ReportItem[];
    contractId: string;
    contract: string;
    adjustment: number;
    management: number;
    calcMemId: string
    calcMem: string;
    reportId: string;
    report: string;
    startDate: Date;
    endDate: Date;
    total: number;
}


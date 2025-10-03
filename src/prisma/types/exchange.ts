import {
  Asset,
  AssetModel,
  Building,
  CalcMem,
  Contract,
  ContractItem,
  Department,
  Exchange,
  Room,
  Subscriber,
  Term,
  Ticket,
} from "@prisma/client";

export type ExchangeSelect = Pick<
  Exchange,
  "id" | "status" | "loanDate" | "devDate"
> & {
  subscriber: Pick<Subscriber, "id" | "name">;
  department: Pick<Department, "id" | "initials" | "name" | "cc">;
};

export type ExchangeCheckboxSelect = Pick<Exchange, "id" | "loanDate"> & {
  department: Pick<Department, "initials" | "name" | "cc">;
  asset: Pick<Asset, "identifier" | "serialnumber"> & {
    contractItem: Pick<ContractItem, "description" | "rv">;
    contract: Pick<Contract, "id" | "identifier" | "company"> & {
      calcMem: Pick<CalcMem, "adjustment" | "managementPercent">;
    };
    assetModel: Pick<AssetModel, "brand" | "model">;
  };
};

export type ExchangeColumns = Omit<
  Exchange,
  | "subscriberId"
  | "assetId"
  | "departmentId"
  | "contractId"
  | "buildingId"
  | "roomId"
> & {
  tickets: Array<Pick<Ticket, "ticket" | "type">>;
  subscriber: Pick<Subscriber, "id" | "name" | "email">;
  department: Pick<Department, "initials" | "name" | "cc">;
  room: Pick<Room, "name"> & {
    building: Pick<Building, "name">;
  };
  asset: Pick<Asset, "identifier" | "serialnumber"> & {
    contractItem: Pick<ContractItem, "description"> & {
      contract: Pick<Contract, "identifier" | "company">;
    };
    assetModel: Pick<AssetModel, "brand" | "model">;
  };
  terms: Array<Pick<Term, "id" | "operation">>;
};

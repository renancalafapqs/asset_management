import {
  Asset,
  AssetModel,
  Building,
  CalcMem,
  Contract,
  ContractItem,
  ContractItemType,
  ProgDiscount,
  Room,
} from "@prisma/client";

export type AssetPartialInfo = Omit<
  Asset,
  | "assetModelId"
  | "status"
  | "registeredIn"
  | "returnedIn"
  | "contractItemId"
  | "createdAt"
  | "updatedAt"
  | "details"
  | "contractId"
  | "firstLoanIn"
>;

export type AssetSimple = AssetPartialInfo & {
  assetModel: AssetModelPartialInfo;
  contractItem: ContractItemPartialInfo;
};

export type AssetOptionsMultiSelect = {
  label: string;
  value: string;
  disable?: boolean;
};

export type ContractPartialInfo = Omit<
  Contract,
  | "status"
  | "calcMemId"
  | "telephone"
  | "startDate"
  | "endDate"
  | "createdAt"
  | "updatedAt"
>;

export type ContractItemPartialInfo = Omit<
  ContractItem,
  | "gracePeriod"
  | "discount"
  | "status"
  | "createdAt"
  | "updatedAt"
  | "contractId"
  | "contractItemTypeId"
  | "rv"
  | "mv"
  | "image"
>;

export type ContractItemWithContract = ContractItem & {
  contract: Contract;
  contractItemType: ContractItemType;
};

export type AssetModelPartialInfo = Omit<
  AssetModel,
  "image" | "contractItemId" | "createdAt" | "updatedAt"
>;

export type BuildingPartialInfo = Omit<Building, "createdAt" | "updatedAt">;

export type RoomPartialInfo = Omit<Room, "createdAt" | "updatedAt">;

export type CalcMemWithProgDiscount = CalcMem & {
  progDiscount: ProgDiscount[];
};

export type CalcMemPartialInfo = Omit<
  CalcMem,
  | "status"
  | "gracePeriod"
  | "graceDaysPeriod"
  | "discount"
  | "createdAt"
  | "updatedAt"
>;

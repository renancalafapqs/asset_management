import { Asset, AssetModel, CalcMem, Contract, ContractItem } from "@prisma/client";

export type AssetColumns = Pick<
  Asset,
  "id" | "status" | "identifier" | "serialnumber" | "registeredIn" | "updatedAt"
> & {
  contract: Pick<Contract, "identifier" | "company">;
  contractItem: Pick<ContractItem, "description">;
  assetModel: Pick<AssetModel, "brand" | "model">;
  children: Asset["id"][];
  parent: Asset["id"] | undefined;
};

export type AssetView = Asset & {
  contract: Contract;
  contractItem: ContractItem;
  assetModel: AssetModel;
};

export type AssetEdit = Asset & {
  contract: Contract;
  contractItem: ContractItem;
  assetModel: AssetModel;
  children: Asset[];
  parent: Asset | null;
};

export type AssetSelect = Pick<
  Asset,
  "id" | "identifier" | "serialnumber" | "parentId"
> & {
  assetModel: Pick<AssetModel, "id" | "brand" | "model">;
  contractItem: Pick<ContractItem, "id" | "description" | "icon" | "rv">;
  contract: Pick<Contract, "id" | "identifier" | "company"> & {
    calcMem: Pick<CalcMem, "managementPercent" | "adjustment">;
  };
};

export type AssetRelationship = Pick<
  Asset,
  "id" | "identifier" | "serialnumber"
> & {
  type: "Parent" | "Child";
};

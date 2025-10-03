import type { AssetModel, Contract, ContractItem, Asset, ContractItemType } from "@prisma/client";

export type ContractItemWithContract = ContractItem & {
  contract: Contract;
};

export type ContractItemView = ContractItem & {
  contract: Contract;
  contractItemType: ContractItemType;
  assetModel: AssetModel[];
  asset: Asset[];
};

export type ContractItemSelect = Pick<
  ContractItem,
  "id" | "description" | "icon"
> & {
  contract: Pick<Contract, "id" | "identifier" | "company">;
};

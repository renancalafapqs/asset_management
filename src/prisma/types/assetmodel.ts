import { AssetModel, ContractItem } from "@prisma/client";

export type AssetModelView = AssetModel & {
  contractItem: ContractItem;
};

export type AssetModelSelect = Pick<AssetModel, "id" | "brand" | "model"> & {
  contractItem: Pick<ContractItem, "id" | "description" | "icon">;
};

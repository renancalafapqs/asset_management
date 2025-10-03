import {
  Exchange,
  Subscriber,
  Asset,
  ContractItem,
  Term,
  AssetModel,
  Department,
  Ticket,
  User,
} from "@prisma/client";

export type TermPrint = Omit<
  Term,
  | "subscriberId"
  | "exchangeId"
  | "issuerId"
  | "signedById"
  | "pdf"
  | "createdAt"
  | "updatedAt"
> & {
  signedBy: Pick<Subscriber, "name" | "email"> | null;
  subscriber: Pick<Subscriber, "name" | "email">;
  issuer: Pick<User, "id" | "name" | "email">;
  exchanges: Array<
    {
      tickets: Array<Ticket>;
      asset: Pick<Asset, "identifier" | "serialnumber"> & {
        contractItem: Pick<ContractItem, "description">;
        assetModel: Pick<AssetModel, "brand" | "model">;
      };
      department: Pick<Department, "name" | "initials" | "cc">;
    } & Pick<Exchange, "id" | "loanDate" | "devDate" | "details">
  >;
};

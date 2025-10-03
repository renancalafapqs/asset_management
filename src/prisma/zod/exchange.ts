import * as z from "zod";

const _OptionsSchema = z.object({
  value: z.string(),
  label: z.string(),
});

export const _ExchangeModel = z.object({
  id: z.string(),
  status: z.string(),
  assetId: z.string(),
  userId: z.string(),
  departmentId: z.string(),
  loanDate: z.date(),
  devDate: z.date().nullish(),
  daysOff: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date().nullish(),
});

export const _LoanExchangeForm = z.object({
  assets: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one item.",
  }),
  subscriberId: z.string().min(1),
  departmentId: z.string().min(1),
  issuerId: z.string().min(1),
  contractId: z.string().min(1),
  roomId: z.string().min(1),
  ticketId: z.string().optional(),
  loanDate: z.date(),
  details: z.string().optional(),
});

export const _GiveBackExchangeForm = z.object({
  contractId: z.string().min(1),
  subscriberId: z.string().min(1),
  issuerId: z.string().min(1),
  ticketId: z.string().optional(),
  details: z.string().optional(),
  exchanges: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one item.",
  }),
  devDate: z.date(),
});

export const _TransferExchangeForm = z.object({
  exchanges: z.array(z.string()).min(1),
  subscriberId: z.string().min(1),
  departmentId: z.string().min(1),
  contractId: z.string().min(1),
  buildingId: z.string().min(1),
  roomId: z.string().min(1),
  loanDate: z.date(),
  devDate: z.date(),
});

export const _ShipExchangeForm = z.object({
  exchanges: z.array(z.string()).min(1),
  buildingId: z.string(),
  roomId: z.string(),
  ticketId: z.string().optional(),
  details: z.string().optional(),
  updatedAt: z.date().nullish(),
});

export type SimpleExchange = Omit<
  z.infer<typeof _ExchangeModel>,
  "createdAt" | "updatedAt" | "assetId"
>;

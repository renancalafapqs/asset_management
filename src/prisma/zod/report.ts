import * as z from "zod";

const monthYearRegex = /^(0?[0-9]|1[0-1])\/\d{4}$/;

export const _addMeasurementForm = z.object({
  name: z.string().min(1, {
    message: "Name is required",
  }),
  description: z.string().optional(),
  period: z.string().refine((value) => monthYearRegex.test(value), {
    message: "Invalid format, must be MM/YYYY",
  }).refine((value) => {
    const [month, year] = value.split('/').map(Number);
    return month >= 0 && month <= 11 && year >= 2023 && year <= 2100;
  }, {
    message: "Invalid month or year, must be between 01/2023 and 12/2100",
  }),
  contractId: z.string(),
});

export const _addQuantitativeForm = z.object({
  departmentIds: z.array(z.string()).min(1, {
    message: "Selecione pelo menos um departamento",
  }),
});

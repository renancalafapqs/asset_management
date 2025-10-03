import * as z from "zod";

export const _AddBuildingForm = z.object({
  name: z.string().min(1, {
    message: "Name is required",
  }),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
});

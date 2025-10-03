import * as z from "zod";

export const _AddRoomForm = z.object({
  name: z.string().min(1, {
    message: "Name is required",
  }),
  instructions: z.string().optional(),
  buildingId: z.string().min(1, {
    message: "Building is required",
  }),
});


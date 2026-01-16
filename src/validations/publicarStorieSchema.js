import { z } from "zod";

export const publicarStorieSchema = z.object({
  description: z
    .string()
    .min(5, { message: "La descripción debe tener al menos 5 caracteres" })
    .max(300, { message: "Máximo 300 caracteres" }),
  imgstorie: z
    .any()
    .refine((files) => files?.length > 0, {
      message: "Se requiere al menos una imagen",
    }),
});
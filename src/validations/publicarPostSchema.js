import { z } from "zod";

export const publicarPostSchema = z.object({
  title: z
    .string()
    .min(3, "El título debe tener al menos 3 caracteres")
    .max(100, "El título no puede superar los 100 caracteres"),

  subtitle: z
    .string()
    .min(3, "El subtítulo debe tener al menos 3 caracteres")
    .max(150, "El subtítulo no puede superar los 150 caracteres"),

  content: z
    .string()
    .min(10, "El contenido debe tener al menos 10 caracteres"),

  imgs: z
    .any()
    .refine((files) => {
      if (!files) return true; // No es obligatorio
      if (!(files instanceof Array)) return false;
      if (files.length > 5) return false;
      return files.every((file) => file instanceof File);
    }, "Solo se permiten hasta 5 imágenes válidas"),
});

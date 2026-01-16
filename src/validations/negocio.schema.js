// validations/negocio.schema.js
import { z } from "zod";

export const crearNegocioSchema = z.object({
  nombre: z.string().min(3, "El nombre es obligatorio").max(100),
  descripcion: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  categoriaId: z.string().uuid("Seleccione una categoría válida"),
  modeloMonetizacion: z.enum(["COMISION", "SUSCRIPCION"], {
    required_error: "Selecciona un modelo de monetización",
  }),
  imagenNegocio: z
    .any()
    .refine(
      (file) => file instanceof File,
      "Debe seleccionar una imagen"
    ),
  // Datos Bancarios (Obligatorios según requerimiento)
  banco: z.string().min(2, "El nombre del banco es obligatorio"),
  tipoCuenta: z.string().min(2, "Tipo de cuenta es obligatorio"),
  numeroCuenta: z.string().min(5, "Número de cuenta es obligatorio"),
  titularCuenta: z.string().min(3, "Titular de la cuenta es obligatorio"),
});

export const editarNegocioSchema = z.object({
  nombre: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100)
    .optional(),
  descripcion: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .optional(),
  categoriaId: z
    .string()
    .uuid("Seleccione una categoría válida")
    .optional(),
  modeloMonetizacion: z
    .enum(["COMISION", "SUSCRIPCION"])
    .optional(),
  imagenNegocio: z
    .any()
    .optional()
    .refine(
      (file) => !file || file instanceof File,
      "Debe seleccionar una imagen válida"
    ),
  banco: z.string().min(2).optional(),
  tipoCuenta: z.string().min(2).optional(),
  numeroCuenta: z.string().min(5).optional(),
  titularCuenta: z.string().min(3).optional(),
});

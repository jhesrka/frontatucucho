import { z } from "zod";

export const crearProductoSchema = z
  .object({
    nombre: z.string().min(3, "El nombre del producto es obligatorio"),
    descripcion: z
      .string()
      .min(5, "La descripción debe tener al menos 5 caracteres"),
    precio: z
      .string()
      .refine((val) => !isNaN(Number(val)), {
        message: "Debe ingresar un número válido",
      })
      .transform((val) => Number(val))
      .refine((val) => val > 0, {
        message: "El precio debe ser mayor que cero",
      }),

    // ModeloMonetizacion no va aquí porque no es input del formulario

    precioParaApp: z
      .union([z.string(), z.undefined()])
      .transform((val) =>
        val === undefined || val === "" ? undefined : Number(val)
      )
      .refine((val) => val === undefined || !isNaN(val), {
        message: "Debe ser un número válido",
      })
      .refine((val) => val === undefined || val > 0, {
        message: "El precio para app debe ser mayor a cero",
      }),

    imagen: z
      .any()
      .refine((file) => file instanceof File, "Debe seleccionar una imagen"),

    tipoId: z.string().uuid("Seleccione un tipo válido").optional(),
    nuevoTipo: z
      .string()
      .min(3, "El nuevo tipo debe tener al menos 3 caracteres")
      .optional(),

    // negocioId no va aquí porque viene del contexto, no es input del formulario
  })
  .refine(
    (data) =>
      (!!data.tipoId && !data.nuevoTipo) || (!data.tipoId && !!data.nuevoTipo),
    {
      message:
        "Debe ingresar un nuevo tipo o seleccionar uno existente, pero no ambos.",
      path: ["tipoId"],
    }
  );

export const editarProductoSchema = z.object({
  nombre: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .optional(),

  descripcion: z
    .string()
    .min(5, "La descripción debe tener al menos 5 caracteres")
    .optional(),

  precioParaApp: z
    .union([z.string(), z.undefined()])
    .transform((val) =>
      val === undefined || val === "" ? undefined : Number(val)
    )
    .refine((val) => val === undefined || !isNaN(val), {
      message: "Debe ingresar un número válido",
    })
    .refine((val) => val === undefined || val > 0, {
      message: "El precio para app debe ser mayor que cero",
    }),

  precioParaApp: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(Number(val)), {
      message: "Debe ingresar un número válido",
    })
    .transform((val) =>
      val === "" || val === undefined ? undefined : Number(val)
    )
    .refine((val) => val === undefined || val > 0, {
      message: "El precio para app debe ser mayor que cero",
    }),

  imagen: z
    .any()
    .optional()
    .refine(
      (file) => file === undefined || file === null || file instanceof File,
      "Debe seleccionar una imagen válida"
    ),

  tipoId: z.string().uuid("Tipo inválido").optional(),

  nuevoTipo: z
    .string()
    .min(3, "El nuevo tipo debe tener al menos 3 caracteres")
    .optional(),

  // ModeloMonetizacion y negocioId no van aquí porque no son inputs
});

import * as z from "zod";

// Esquema de login con email
export const loginSchema = z.object({
  email: z.string().min(4, "Campo requerido"),
  password: z.string().min(8, "Campo requerido"),
});

// Esquema de login con username

export const loginAdminSchema = z.object({
  username: z.string().min(4, "Campo requerido"),
  password: z.string().min(8, "Campo requerido"),
});

// Esquema de login con cedula

export const loginMotorizadoSchema = z.object({
  cedula: z.string().min(4, "Campo requerido"),
  password: z.string().min(8, "Campo requerido"),
});

// Esquema de registro
export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(15, "El nombre no debe superar los 15 caracteres"),
  surname: z
    .string()
    .min(2, "El apellido debe tener al menos 2 caracteres")
    .max(15, "El apellido no debe superar los 15 caracteres"),
  email: z.string().email("Correo inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&_])/,
      "La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial. Ej: Clave123#"
    ),
  birthday: z
    .string()
    .refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: "La fecha debe tener el formato DD-MM-YYYY",
    })
    .refine(
      (val) => {
        const today = new Date();
        const birthDate = new Date(val);
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        const dayDiff = today.getDate() - birthDate.getDate();
        const finalAge =
          monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;
        return finalAge >= 18;
      },
      {
        message: "Debes tener al menos 18 años",
      }
    ),
  whatsapp: z.string().regex(/^0\d{9}$/, {
    message:
      "El número debe comenzar con 0 y tener exactamente 10 dígitos. Ej: 0912345678",
  }),
  photoperfil: z
    .any()
    .optional()
    .refine((file) => !file || file instanceof File, {
      message: "Archivo inválido",
    })
    .refine((file) => !file || file.type?.startsWith("image/"), {
      message: "El archivo debe ser una imagen válida",
    })
    .refine((file) => !file || file.size <= 7 * 1024 * 1024, {
      message: "La imagen no debe superar los 7MB",
    }),
});

export const registerAdminSchema = z.object({
  username: z
    .string()
    .min(2, "El usuario debe tener al menos 2 caracteres")
    .max(15, "El usuario no debe superar los 15 caracteres"),
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(15, "El nombre no debe superar los 15 caracteres"),
  surname: z
    .string()
    .min(2, "El apellido debe tener al menos 2 caracteres")
    .max(15, "El apellido no debe superar los 15 caracteres"),
  email: z.string().email("Correo inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&_])/,
      "La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial. Ej: Clave123#"
    ),

  whatsapp: z.string().regex(/^0\d{9}$/, {
    message:
      "El número debe comenzar con 0 y tener exactamente 10 dígitos. Ej: 0912345678",
  }),
  rol: z.enum(["ADMIN", "ASISTENTE"]),
});

export const registerMotorizadoSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(15, "El nombre no debe superar los 15 caracteres"),
  surname: z
    .string()
    .min(2, "El apellido debe tener al menos 2 caracteres")
    .max(15, "El apellido no debe superar los 15 caracteres"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&_])/,
      "La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial. Ej: Clave123#"
    ),
  whatsapp: z.string().regex(/^0\d{9}$/, {
    message:
      "El número debe comenzar con 0 y tener exactamente 10 dígitos. Ej: 0912345678",
  }),
  cedula: z
    .string()
    .length(10, "La cédula debe tener exactamente 10 dígitos")
    .regex(/^\d+$/, "La cédula debe contener solo números"),
});

export const registerPost = z.object({
  title: z
    .string()
    .min(2, "El título debe tener mínimo 2 caracteres")
    .max(20, "El título debe tener máximo 20 caracteres"),

  subtitle: z
    .string()
    .min(2, "El subtítulo debe tener mínimo 2 caracteres")
    .max(20, "El subtítulo debe tener máximo 20 caracteres"),

  content: z
    .string()
    .max(1000, "La descripción debe tener máximo 1000 caracteres"),

  imgs: z
    .array(z.string())
    .max(5, "No se permiten más de 5 imágenes")
    .optional(),
});

// rechargeSchema.js

export const rechargeSchema = z.object({
  amount: z
    .string()
    .refine((val) => !isNaN(Number(val)), {
      message: "Debe ser un número válido",
    }) // valida que sea número
    .transform((val) => Number(val)) // convierte string a número
    .refine((num) => /^(\d+(\.\d{1,2})?|\d+)$/.test(num.toString()), {
      message: "Solo se permiten hasta dos decimales",
    })
    .refine((num) => num > 0, { message: "Debe ser mayor que 0" }),

  bank_name: z.string().nonempty("El nombre del banco es obligatorio"),
  transaction_date: z
    .string()
    // Validar formato explícito: YYYY-MM-DD (puedes cambiar si usas otro)
    .refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: "Formato de fecha inválido. Usa DD-MM-AAAA",
    })
    .refine(
      (val) => {
        const date = new Date(val);
        return !isNaN(date.getTime()) && date <= new Date();
      },
      {
        message: "La fecha es inválida o es futura",
      }
    ),

  receipt_number: z
    .string()
    .nonempty("El número de comprobante es obligatorio"),
  receipt_image: z.any(),
});

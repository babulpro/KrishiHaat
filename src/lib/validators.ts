import { z } from "zod";
import { CROP_CATEGORIES } from "@/lib/constants";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address");

export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[a-z]/, "Password must contain a lowercase letter");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Full name is required"),
    email: emailSchema,
    password: passwordSchema,
    phone: z.string().trim().min(10, "Enter a valid phone number"),
    district: z.string().min(1, "Select your district"),
    address: z.string().trim().min(5, "Enter a complete address"),
    role: z.enum(["user", "operator"]),
    farmName: z.string().trim(),
  })
  .refine(
    (values) => values.role !== "operator" || values.farmName.length > 0,
    {
      path: ["farmName"],
      message: "Farm / group name is required for operators",
    },
  );

export type RegisterValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  })
  .refine((values) => values.currentPassword !== values.newPassword, {
    path: ["newPassword"],
    message: "New password must be different from your current password",
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const orderSchema = z.object({
  quantityKg: z.coerce
    .number()
    .int("Quantity must be a whole number")
    .positive("Quantity must be greater than 0"),
  phone: z.string().trim().min(10, "Enter a valid phone number"),
  district: z.string().min(1, "Select a delivery district"),
  address: z.string().trim().min(5, "Enter a complete delivery address"),
});

export type OrderValues = z.infer<typeof orderSchema>;

export const createBatchSchema = z
  .object({
    cropId: z.string().min(1, "Select a crop"),
    title: z.string().trim().min(5, "Title must be at least 5 characters"),
    harvestDate: z.string().min(1, "Select a harvest date"),
    deliveryWindow: z.string().trim().min(1, "Delivery window is required"),
    district: z.string().min(1, "Select a district"),
    address: z.string().trim().min(3, "Farm address is required"),
    totalKg: z.coerce
      .number()
      .int("Total kg must be a whole number")
      .positive("Total kg must be greater than 0"),
    pricePerKg: z.coerce
      .number()
      .positive("Price per kg must be greater than 0"),
    minOrderKg: z.coerce
      .number()
      .int("Minimum order must be a whole number")
      .positive("Minimum order must be greater than 0"),
  })
  .refine((values) => values.minOrderKg <= values.totalKg, {
    path: ["minOrderKg"],
    message: "Minimum order cannot be greater than total kg",
  });

export type CreateBatchValues = z.infer<typeof createBatchSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  image: z
    .string()
    .trim()
    .url("Enter a valid image URL")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .min(10, "Enter a valid phone number")
    .or(z.literal("")),
  district: z.string().or(z.literal("")),
  address: z
    .string()
    .trim()
    .min(5, "Enter a complete address")
    .or(z.literal("")),
  farmName: z.string().trim().optional().default(""),
});

export type ProfileValues = z.infer<typeof profileSchema>;

export const cropSchema = z.object({
  name: z.string().trim().min(2, "Crop name is required"),
  category: z.enum(CROP_CATEGORIES),
  image: z.string().trim().url("Enter a valid image URL"),
  season: z.string().trim().min(2, "Season is required"),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters"),
  isActive: z.boolean().default(true),
});

export type CropValues = z.infer<typeof cropSchema>;

export const aiQuestionSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Write a question")
    .max(500, "Question must be 500 characters or less"),
});

export type AiQuestionValues = z.infer<typeof aiQuestionSchema>;

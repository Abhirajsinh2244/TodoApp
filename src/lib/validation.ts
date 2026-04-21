// src/lib/validation.ts
import * as z from "zod";

export const todoSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().optional(),
  // Remove .default("medium")
  priority: z.enum(["low", "medium", "high"]), 
  due_date: z.string().optional(),
  // Remove .default(false)
  is_completed: z.boolean(),
});

export type TodoFormValues = z.infer<typeof todoSchema>;

export interface Todo extends TodoFormValues {
  id: string;
  created_at: string;
  updated_at: string;
}

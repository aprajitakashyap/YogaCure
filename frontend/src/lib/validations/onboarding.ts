import { z } from "zod";

export const basicsSchema = z.object({
  age: z.number().min(1, "Age is required").max(150, "Please enter a valid age"),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"], {
    required_error: "Please select your gender",
  }),
  height_cm: z.number().min(50, "Height must be at least 50cm").max(300, "Please enter a valid height"),
  weight_kg: z.number().min(20, "Weight must be at least 20kg").max(500, "Please enter a valid weight"),
  occupation: z.string().optional(),
});

export const lifestyleSchema = z.object({
  activity_level: z.enum(["sedentary", "lightly_active", "moderately_active", "very_active", "extremely_active"], {
    required_error: "Please select your activity level",
  }),
  daily_sitting_hours: z.number().min(0).max(24).optional(),
  daily_standing_hours: z.number().min(0).max(24).optional(),
  average_sleep_hours: z.number().min(0).max(24).optional(),
  sleep_quality: z.number().min(1).max(10).optional(),
  stress_level: z.number().min(1).max(10).optional(),
  smoking_habit: z.enum(["never", "former", "occasionally", "regularly"]).optional(),
  alcohol_consumption: z.enum(["never", "occasionally", "moderately", "frequently"]).optional(),
});

export const medicalSchema = z.object({
  blood_group: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "unknown"]).optional(),
  chronic_illnesses: z.array(z.string()).optional(),
  other_conditions: z.string().optional(),
  past_surgeries: z.string().optional(),
  current_medications: z.string().optional(),
});

export const painSchema = z.object({
  pain_areas: z.array(z.string()).optional(),
  pain_severity: z.number().min(0).max(10).optional(),
  pain_types: z.array(z.enum(["sharp", "dull", "burning", "tingling", "throbbing", "shooting", "stabbing"])).optional(),
  pain_triggers: z.array(z.string()).optional(),
  pain_duration: z.enum(["acute", "subacute", "chronic"]).optional(),
  affected_side: z.enum(["left", "right", "both", "central"]).optional(),
});

export const goalsSchema = z.object({
  wellness_goals: z.array(z.string()).min(1, "Please select at least one wellness goal"),
  skill_level: z.enum(["beginner", "intermediate", "advanced"], {
    required_error: "Please select your skill level",
  }),
  practice_days: z.array(z.string()).min(1, "Please select at least one practice day"),
  preferred_time_slot: z.string().optional(),
  session_length: z.number().min(5).max(120).optional(),
  available_equipment: z.array(z.string()).optional(),
  language_preference: z.string().default("english"),
});

export type BasicsFormData = z.infer<typeof basicsSchema>;
export type LifestyleFormData = z.infer<typeof lifestyleSchema>;
export type MedicalFormData = z.infer<typeof medicalSchema>;
export type PainFormData = z.infer<typeof painSchema>;
export type GoalsFormData = z.infer<typeof goalsSchema>;

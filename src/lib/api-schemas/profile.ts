import { z } from "zod/v4";

// What the phone reads of the signed-in person's own profile.
export const Profile = z.object({
  displayName: z.string(),
  city: z.string(),
  // An Iranian mobile as 09xxxxxxxxx, or null: the number is optional.
  phone: z.string().nullable(),
  interests: z.array(z.string()),
  xp: z.record(z.string(), z.number()),
});

export const ProfileInput = z.object({
  displayName: z.string().trim().min(1).max(80),
  city: z.string().trim().max(60),
  phone: z
    .string()
    .regex(/^09\d{9}$/)
    .nullable(),
  interests: z.array(z.string().max(40)).max(50),
  xp: z.record(z.string().max(40), z.number().min(0).max(1_000_000)),
});

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Profile, ProfileInput } from "@/lib/api-schemas/profile";
import { apiGet, apiHandlers, apiPut } from "@/lib/api-route";

const COLUMNS = "display_name, city, phone, interests, xp";
type Row = { display_name: string; city: string; phone: string | null; interests: string[]; xp: unknown };

function toProfile(row: Row) {
  const xp: Record<string, number> = {};
  if (row.xp && typeof row.xp === "object" && !Array.isArray(row.xp)) {
    for (const [key, value] of Object.entries(row.xp)) if (typeof value === "number") xp[key] = value;
  }
  return { displayName: row.display_name, city: row.city, phone: row.phone, interests: row.interests, xp };
}

export const Route = createFileRoute("/api/public/profile")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyProfile",
        summary: "The signed-in person's own profile, or null before they have filled one in.",
        output: z.object({ email: z.string().nullable(), profile: Profile.nullable() }),
        handler: async ({ supabase, userId, getUser }) => {
          const user = await getUser();
          const { data, error } = await supabase.from("profiles").select(COLUMNS).eq("id", userId).maybeSingle();
          if (error) throw error;
          // A row the sign-up trigger made and nobody filled in yet is not a profile.
          return { email: user.email ?? null, profile: data && data.display_name ? toProfile(data) : null };
        },
      }),
      apiPut({
        name: "saveMyProfile",
        summary: "Creates or replaces the signed-in person's own profile.",
        input: ProfileInput,
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("profiles")
            .upsert({ id: userId, display_name: input.displayName, city: input.city, phone: input.phone, interests: input.interests, xp: input.xp })
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return toProfile(data);
        },
      }),
    ),
  },
});

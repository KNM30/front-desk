import "server-only";
import { createClient } from "@supabase/supabase-js";
import { isDeepStrictEqual } from "node:util";
import { sets } from "../config/questions";
import type { Repository } from "./intake";
const slug = "northfield-lane";
export function supabase(): Repository {
  const db = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return {
    async agency() {
      const { data, error } = await db
        .from("agencies")
        .select("name,states,replyBusinessDays:reply_days")
        .eq("slug", slug)
        .single();
      if (error) throw error;
      return data;
    },
    async questions(type) {
      const { data, error } = await db
        .from("question_sets")
        .select("definition")
        .eq("agency", slug)
        .eq("line", type)
        .eq("version", sets[type].version)
        .single();
      if (error || !isDeepStrictEqual(data.definition, sets[type]))
        throw new Error("Question set mismatch");
      return sets[type];
    },
    async save(entry) {
      const { data, error } = await db.rpc("save_quote", { payload: entry });
      if (error) throw error;
      return data;
    },
  };
}

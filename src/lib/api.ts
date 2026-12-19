import { mock } from "./mock";
import { supabase } from "./supabase";
import type { Repository } from "./intake";
export async function api(
  action: (repo: Repository) => Promise<{ status: number; body: unknown }>,
) {
  try {
    const mode = process.env.QUOTE_REPOSITORY || "mock";
    if (!["mock", "supabase"].includes(mode)) throw new Error();
    const result = await action(mode === "mock" ? mock : supabase());
    return Response.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { error: "Service unavailable. Please try again." },
      { status: 503 },
    );
  }
}
export async function read(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return null;
  const raw = await req.text();
  try {
    return raw.length < 16000 ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

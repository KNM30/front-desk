import { api } from "@/lib/api";
export function GET() {
  return api(async (repo) => ({ status: 200, body: await repo.agency() }));
}

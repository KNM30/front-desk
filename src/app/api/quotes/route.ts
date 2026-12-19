import { api, read } from "@/lib/api";
import { submit } from "@/lib/intake";
export function POST(req: Request) {
  return api(async (repo) => submit(await read(req), repo));
}

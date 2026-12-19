import { api, read } from "@/lib/api";
import { eligibility } from "@/schemas/quote";
import { checkZip, invalid } from "@/lib/intake";
export function POST(req: Request) {
  return api(async (repo) => {
    const input = eligibility.safeParse(await read(req));
    if (!input.success) return invalid;
    const body = checkZip(input.data.zip, (await repo.agency()).states);
    return body.state ? { status: 200, body } : invalid;
  });
}

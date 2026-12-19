import { api } from "@/lib/api";
import { line } from "@/schemas/quote";
export function GET(
  _: Request,
  { params }: { params: Promise<{ type: string }> },
) {
  return api(async (repo) => {
    const type = line.safeParse((await params).type);
    return type.success
      ? { status: 200, body: await repo.questions(type.data) }
      : { status: 404, body: { error: "Unknown line" } };
  });
}

import zipcodes from "zipcodes";
import { sets, wording } from "../config/questions";
import { submission, type Submission } from "../schemas/quote";
import type { Agency, Line, Receipt } from "../types/quote";
import { mockEmail } from "./notifications";

export type Entry = Submission & {
  state: string;
  grant: ReturnType<typeof wording>;
};
export interface Repository {
  agency(): Promise<Agency>;
  questions(type: Line): Promise<(typeof sets)[Line]>;
  save(entry: Entry): Promise<{ created: boolean; receipt: Receipt } | null>;
}
export function checkZip(zip: string, states: string[]) {
  const found = zipcodes.lookup(zip);
  const state = found?.country === "US" ? found.state : null;
  return { eligible: !!state && states.includes(state), state };
}
export const invalid = {
  status: 422,
  body: { error: "Check your ZIP, answers and consent." },
};
export async function submit(input: unknown, repo: Repository) {
  const parsed = submission.safeParse(input);
  if (!parsed.success) return invalid;
  const data = parsed.data;
  const { state, eligible } = checkZip(data.zip, (await repo.agency()).states);
  if (!state || !eligible) return invalid;
  await repo.questions(data.type);
  const saved = await repo.save({
    ...data,
    state,
    grant: wording(data.contact),
  });
  if (!saved)
    return {
      status: 409,
      body: { error: "Request already used. Start a new quote." },
    };
  if (saved.created) await mockEmail(saved.receipt);
  return { status: saved.created ? 201 : 200, body: saved.receipt };
}

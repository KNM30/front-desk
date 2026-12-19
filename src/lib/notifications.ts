import type { Receipt } from "../types/quote";
export async function mockEmail({ reference }: Receipt) {
  return { subject: `Quote request ${reference}`, delivery: "simulated" };
}

import { z } from "zod";
import { sets, visible, wording } from "../config/questions";
import type { Field } from "../types/quote";
export const line = z.enum(["builders-risk", "business-owners"]);
export const eligibility = z.strictObject({ zip: z.string().regex(/^\d{5}$/) });
const text = z.string().trim().max(300);
const contact = text.refine(
  (s) =>
    (z.email().safeParse(s).success &&
      /\.example$|@example\.(org|com|net)$/i.test(s)) ||
    (/^[+\d() .-]+$/.test(s) &&
      /^1?[2-9]\d{2}55501\d\d$/.test(s.replace(/\D/g, ""))),
  "Use a fictional email ending in .example or a number like (614) 555-0177.",
);
export function issue(f: Field, a: Record<string, string>) {
  const s = a[f.key]?.trim();
  if (!s) return f.optional ? null : "Required";
  if (f.options && !f.options.includes(s)) return "Choose an option";
  if (f.kind === "date" && !z.iso.date().safeParse(s).success)
    return "Enter a valid date";
  if (f.key === "finish" && s < a.start)
    return "Finish must be on or after the start";
  if (
    f.kind === "year" &&
    (!/^[1-9]\d{3}$/.test(s) || Number(s) > new Date().getFullYear())
  )
    return "Enter a valid construction year";
  if (
    f.kind === "money" &&
    !/^\$?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s)
  )
    return "Enter a dollar amount";
  if (f.kind === "count" && !/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s))
    return "Enter a whole number";
  return null;
}
export const submission = z
  .strictObject({
    ...eligibility.shape,
    id: z.uuid(),
    type: line,
    version: z.literal(1),
    answers: z.record(z.string(), text),
    name: text.min(1, "Required"),
    contact,
    referral: text,
    referrer: z
      .string()
      .max(253)
      .regex(/^[a-z\d.-]*$/i),
    consent: z.string(),
  })
  .superRefine(({ type, answers, contact, consent }, ctx) => {
    const fields = visible(sets[type].fields, answers);
    function fail(path: string[], message: string) {
      ctx.addIssue({ code: "custom", path, message });
    }
    for (const f of fields) {
      const error = issue(f, answers);
      if (error) fail(["answers", f.key], error);
    }
    if (Object.keys(answers).some((k) => !fields.some((f) => f.key === k)))
      fail(["answers"], "Unexpected answer");
    if (answers.role === "Contractor")
      fail(["answers", "role"], "Contractor set unavailable");
    if (consent !== wording(contact).text)
      fail(["consent"], "Consent required");
  });
export type Submission = z.infer<typeof submission>;

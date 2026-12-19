import test from "node:test";
import assert from "node:assert/strict";
import { submission } from "../src/schemas/quote";
import { sets } from "../src/config/questions";
const sample = {
  id: crypto.randomUUID(),
  zip: "43035",
  type: "business-owners",
  version: 1,
  name: "Taylor Brooks",
  contact: "taylor@thirdshift.example",
  referral: "Website",
  referrer: "",
  consent: sets["business-owners"].consent.email.text,
  answers: {
    business: "Cafe",
    address: "8790 Sample Plaza",
    tenure: "Lease",
    lease: "Liability",
    sales: "380000",
    employees: "6",
    area: "1400",
    claims: "None",
    needed: "2027-02-01",
    policy: "None yet",
  },
};
test("lease requirements apply only to tenants", () => {
  const valid = (answers: Record<string, string>) =>
    submission.safeParse({ ...sample, answers }).success;
  assert.ok(valid(sample.answers));
  const { lease, ...other } = sample.answers;
  assert.ok(lease);
  assert.ok(!valid(other));
  const owner = { ...other, tenure: "Own", year: "1990", roof: "4" };
  assert.ok(valid(owner));
  assert.ok(!valid({ ...owner, lease }));
  assert.ok(!valid({ ...owner, roof: "" }));
});
import { submit, checkZip } from "../src/lib/intake";
import { mock } from "../src/lib/mock";
test("eligibility and consent are enforced before saving", async () => {
  assert.equal(checkZip("46204", ["IN"]).eligible, true);
  assert.equal(checkZip("90210", ["OH", "IN"]).eligible, false);
  for (const bad of [
    { zip: "90210" },
    { contact: "real@business.com" },
    { consent: "" },
    { contact: "6145550177" },
    { answers: { ...sample.answers, employees: "-1" } },
  ]) {
    assert.equal((await submit({ ...sample, ...bad }, mock)).status, 422);
  }
});
test("concurrent retries get one receipt, changed submissions conflict", async () => {
  const [a, b] = await Promise.all([
    submit(sample, mock),
    submit(sample, mock),
  ]);
  assert.deepEqual([a.status, b.status].sort(), [200, 201]);
  assert.deepEqual(a.body, b.body);
  assert.equal((await submit({ ...sample, name: "Other" }, mock)).status, 409);
});
test("builder's risk accepts both roles together, optional lender and ordered dates", () => {
  const data = {
    ...sample,
    type: "builders-risk",
    answers: {
      role: "Both (owner-builder)",
      address: "Sample Drive",
      project: "Renovation",
      value: "$540,000",
      construction: "Masonry",
      start: "2027-01-01",
      finish: "2027-06-01",
      started: "Yes, it's underway",
    },
  };
  assert.ok(submission.safeParse(data).success);
  for (const change of [
    { role: "Contractor" },
    { finish: "2026-12-31" },
    { start: "2027-02-30" },
    { value: "abc" },
  ]) {
    assert.ok(
      !submission.safeParse({
        ...data,
        answers: { ...data.answers, ...change },
      }).success,
    );
  }
});

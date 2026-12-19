import type { Field, Line } from "../types/quote";
export const agency = {
  name: "Northfield Lane Insurance",
  states: ["OH", "IN"],
  replyBusinessDays: 1,
};
export const titles = {
  "builders-risk": "Builder's Risk",
  "business-owners": "Business Owner's Policy",
};
const consent = {
  phone: {
    version: "3.1",
    channels: ["phone", "text", "email"],
    text: "I agree that Northfield Lane Insurance may contact me by phone, text or email about this request. Consent isn't a condition of buying.",
  },
  email: {
    version: "3.2",
    channels: ["email"],
    text: "I agree that Northfield Lane Insurance may contact me by email about this request. Consent isn't a condition of buying.",
  },
};
const builder: Field[] = [
  {
    n: 1,
    key: "role",
    label: "Are you the owner, the contractor, or both?",
    options: ["Owner", "Contractor", "Both (owner-builder)"],
    hint: "Picking Contractor switches to the contractor questions: one yearly policy for all your projects, not just this one.",
  },
  { n: 2, key: "address", label: "Project address" },
  {
    n: 3,
    key: "project",
    label: "New build or renovation?",
    options: ["New build", "Renovation"],
  },
  {
    n: 4,
    key: "value",
    label: "What will the finished project be worth?",
    kind: "money",
  },
  {
    n: 5,
    key: "construction",
    label: "How is it being built?",
    options: ["Wood frame", "Masonry", "Other or not sure"],
  },
  { n: 6, key: "start", label: "Start date", kind: "date" },
  { n: 6, key: "finish", label: "Expected finish", kind: "date" },
  {
    n: 7,
    key: "started",
    label: "Has work started?",
    options: ["Not yet", "Yes, it's underway"],
  },
  {
    n: 8,
    key: "lender",
    label: "Is there a lender? Which one?",
    optional: true,
  },
];
const business: Field[] = [
  {
    n: 1,
    key: "business",
    label: "What does your business do, in one sentence?",
  },
  { n: 2, key: "address", label: "Business address" },
  {
    n: 3,
    key: "tenure",
    label: "Do you own or lease the space? What does the lease require?",
    options: ["Own", "Lease"],
    hint: "Choosing Own adds two more questions: the year the building was built and the roof's age.",
  },
  { n: 3, key: "lease", label: "What does the lease require?", when: "Lease" },
  {
    n: 3,
    key: "year",
    label: "Year the building was built",
    kind: "year",
    when: "Own",
  },
  {
    n: 3,
    key: "roof",
    label: "Roof's age in years",
    kind: "count",
    when: "Own",
  },
  { n: 4, key: "sales", label: "Annual sales, roughly", kind: "money" },
  { n: 5, key: "employees", label: "Employees", kind: "count" },
  { n: 6, key: "area", label: "Square feet you use", kind: "count" },
  {
    n: 7,
    key: "claims",
    label: "Any insurance claims in the last 5 years?",
    options: ["None", "One", "Two or more"],
  },
  { n: 8, key: "needed", label: "Coverage needed by", kind: "date" },
  { n: 8, key: "policy", label: "Current policy" },
];
function set(type: Line, fields: Field[]) {
  return { type, fields, version: 1, consent };
}
export const sets = {
  "builders-risk": set("builders-risk", builder),
  "business-owners": set("business-owners", business),
};
export function visible(fields: Field[], a: Record<string, string>) {
  return fields.filter((f) => !f.when || a.tenure === f.when);
}
export function wording(contact: string) {
  return contact.includes("@") ? consent.email : consent.phone;
}

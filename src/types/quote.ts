export type Line = "builders-risk" | "business-owners";
export type Field = {
  n: number;
  key: string;
  label: string;
  kind?: "date" | "money" | "count" | "year";
  options?: string[];
  when?: "Own" | "Lease";
  optional?: boolean;
  hint?: string;
};
export type Receipt = { reference: string; submittedAt: string };
export type Agency = {
  name: string;
  states: string[];
  replyBusinessDays: number;
};

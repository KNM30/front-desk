"use client";
import { createContext, useContext, useState } from "react";
import type { Submission } from "@/schemas/quote";
import type { Line, Receipt } from "@/types/quote";
import type { sets } from "@/config/questions";
type Session = {
  id: string;
  zip: string;
  state: string;
  questions: (typeof sets)[Line];
  referrer: string;
  success?: { data: Submission; receipt: Receipt };
};
const Context = createContext<{ session?: Session; set: (s: Session) => void }>(
  { set: () => {} },
);
export function Workflow({ children }: { children: React.ReactNode }) {
  const [session, set] = useState<Session>();
  return (
    <Context.Provider value={{ session, set }}>{children}</Context.Provider>
  );
}
export function useWorkflow() {
  return useContext(Context);
}
export async function request(path: string, body?: unknown) {
  const response = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

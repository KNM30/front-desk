"use client";
import { redirect } from "next/navigation";
import { useWorkflow } from "@/context/Workflow";
import { QuoteSummary } from "@/components/quote/QuoteSummary";
export default function Sent() {
  const { session } = useWorkflow();
  if (!session?.success) redirect("/quote");
  return <QuoteSummary {...session.success} />;
}

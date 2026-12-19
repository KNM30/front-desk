import { notFound } from "next/navigation";
import { line } from "@/schemas/quote";
import { QuoteForm } from "@/components/quote/QuoteForm";
export default async function Page({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const parsed = line.safeParse((await params).type);
  if (!parsed.success) notFound();
  return <QuoteForm type={parsed.data} />;
}

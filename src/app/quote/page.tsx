import { Selection } from "@/components/quote/Selection";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  return <Selection key={type} initial={type} />;
}

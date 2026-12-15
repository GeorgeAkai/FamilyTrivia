import { notFound } from "next/navigation";
import { ALL, CATEGORIES, CATEGORY_BY_ID } from "@/data";
import { FamilyPlay } from "./FamilyPlay";

export function generateStaticParams() {
  return [{ category: ALL }, ...CATEGORIES.map((c) => ({ category: c.id }))];
}

export default async function Page({ params }: PageProps<"/play/[category]">) {
  const { category } = await params;
  if (category !== ALL && !CATEGORY_BY_ID[category]) notFound();
  return <FamilyPlay categoryId={category} />;
}

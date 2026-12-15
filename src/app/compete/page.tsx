import type { Metadata } from "next";
import { Compete } from "./Compete";

export const metadata: Metadata = { title: "Competition · Family Trivia" };

export default function Page() {
  return <Compete />;
}

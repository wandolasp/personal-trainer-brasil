import type { Metadata } from "next";
import ImportReviewQueue from "./ImportReviewQueue";

export const metadata: Metadata = { title: "Piloto Belém | Operação do diretório" };

export default function ImportReviewPage() {
  return <ImportReviewQueue />;
}

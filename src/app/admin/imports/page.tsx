import type { Metadata } from "next";
import ImportReviewQueue from "./ImportReviewQueue";

export const metadata: Metadata = { title: "Importações | Operação do diretório" };

export default function ImportReviewPage() {
  return <ImportReviewQueue />;
}

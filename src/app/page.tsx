import { getPublishedTrainers } from "@/lib/directory";
import HomeSearch from "./HomeSearch";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return <HomeSearch trainers={getPublishedTrainers()} />;
}

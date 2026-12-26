import type { Trainer } from "@/data/trainers";

export type DirectorySearchParams = {
  q?: string;
  city?: string;
  neighborhood?: string;
  goal?: string;
  format?: string;
  minPrice?: string;
  maxPrice?: string;
  verified?: string;
  sort?: string;
  page?: string;
};

export type DirectorySearchResult = {
  trainers: Trainer[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
};

export function normalizeSearchText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function searchDirectory(allTrainers: Trainer[], params: DirectorySearchParams, pageSize = 12): DirectorySearchResult {
  const query = normalizeSearchText(params.q || "");
  const terms = query.split(/\s+/).filter(Boolean);
  const city = normalizeSearchText(params.city || "");
  const neighborhood = normalizeSearchText(params.neighborhood || "");
  const goal = normalizeSearchText(params.goal || "");
  const format = normalizeSearchText(params.format || "");
  const minPrice = parsePrice(params.minPrice);
  const maxPrice = parsePrice(params.maxPrice);
  const verified = params.verified === "1" || params.verified === "true";

  const filtered = allTrainers.filter((trainer) => {
    const searchable = normalizeSearchText(`${trainer.name} ${trainer.city} ${trainer.neighborhood} ${trainer.specialty} ${trainer.format} ${trainer.goals.join(" ")}`);
    if (terms.some((term) => !searchable.includes(term))) return false;
    if (city && normalizeSearchText(trainer.city) !== city) return false;
    if (neighborhood && !normalizeSearchText(trainer.neighborhood).includes(neighborhood)) return false;
    if (goal && !trainer.goals.some((item) => normalizeSearchText(item).includes(goal))) return false;
    if (format && !normalizeSearchText(trainer.format).includes(format)) return false;
    if (verified && trainer.cref !== "Verificado") return false;
    if (minPrice !== null && (trainer.priceAmount === undefined || trainer.priceAmount < minPrice)) return false;
    if (maxPrice !== null && (trainer.priceAmount === undefined || trainer.priceAmount > maxPrice)) return false;
    return true;
  });

  const sorted = [...filtered];
  switch (params.sort) {
    case "price-asc":
      sorted.sort((a, b) => (a.priceAmount ?? Number.MAX_SAFE_INTEGER) - (b.priceAmount ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name, "pt-BR"));
      break;
    case "price-desc":
      sorted.sort((a, b) => (b.priceAmount ?? -1) - (a.priceAmount ?? -1) || a.name.localeCompare(b.name, "pt-BR"));
      break;
    case "name":
      sorted.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
      break;
    default:
      break;
  }

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const requestedPage = parseInt(params.page || "1", 10);
  const page = Number.isFinite(requestedPage) ? Math.min(Math.max(requestedPage, 1), totalPages) : 1;
  const offset = (page - 1) * pageSize;
  return { trainers: sorted.slice(offset, offset + pageSize), total, page, totalPages, pageSize };
}

function parsePrice(value?: string) {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

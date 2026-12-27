export const pilotLocation = {
  city: "São Paulo",
  state: "SP",
  neighborhood: "Belém",
} as const;

export const importSources = ["google_places_api", "official_cref", "authorized_csv", "manual"] as const;
export type ImportSource = (typeof importSources)[number];

export type ImportedDirectoryInput = {
  sourceRecordId: string;
  name: string;
  neighborhood: string;
  city?: string;
  state?: string;
  phone?: string;
  website?: string;
  sourceUrl?: string;
  photoUrl?: string;
  photoAuthorized?: boolean;
  crefNumber?: string;
};

export type ImportPublicationStatus = "unpublished" | "published" | "suspended";

export function canPublishImportedRecord(record: { publicationConfirmed: boolean }) {
  return record.publicationConfirmed;
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function parseCsvRows(csv: string) {
  if (csv.length > 1_000_000) throw new Error("O CSV excede 1 MB.");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];
    if (quoted) {
      if (character === '"' && csv[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"' && field.length === 0) quoted = true;
    else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && csv[index + 1] === "\n") index += 1;
      row.push(field);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      field = "";
    } else field += character;
  }

  if (quoted) throw new Error("O CSV contém uma aspa sem fechamento.");
  row.push(field);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

export function parseDirectoryCsv(csv: string): ImportedDirectoryInput[] {
  const rows = parseCsvRows(csv.trimStart().replace(/^\uFEFF/, ""));
  if (rows.length < 2) throw new Error("Inclua o cabeçalho e pelo menos uma linha no CSV.");
  const headers = rows[0].map((value) => normalize(value).replace(/[\s-]+/g, "_"));
  const required = ["source_record_id", "name", "city", "state", "neighborhood"];
  if (required.some((header) => !headers.includes(header))) {
    throw new Error("O CSV precisa das colunas source_record_id, name e neighborhood.");
  }
  const index = (header: string) => headers.indexOf(header);
  const value = (row: string[], header: string) => {
    const position = index(header);
    return position < 0 ? "" : (row[position] || "").trim();
  };

  return rows.slice(1).map((row, rowIndex) => {
    if (row.length !== headers.length) throw new Error(`A linha ${rowIndex + 2} tem quantidade de colunas diferente do cabeçalho.`);
    return {
      sourceRecordId: value(row, "source_record_id"),
      name: value(row, "name"),
      neighborhood: value(row, "neighborhood"),
      phone: value(row, "phone"),
      website: value(row, "website"),
      sourceUrl: value(row, "source_url"),
      photoUrl: value(row, "photo_url"),
      photoAuthorized: value(row, "photo_authorized").toLowerCase() === "true" || value(row, "photo_authorized") === "1",
      city: value(row, "city") || pilotLocation.city,
      state: value(row, "state") || pilotLocation.state,
      crefNumber: value(row, "cref_number"),
    };
  });
}

export function validateImportedRecord(record: ImportedDirectoryInput) {
  if (!record || typeof record !== "object") return { error: "Cada registro precisa ser um objeto válido." } as const;
  const sourceRecordId = typeof record.sourceRecordId === "string" ? record.sourceRecordId.trim() : "";
  const name = typeof record.name === "string" ? record.name.trim().replace(/\s+/g, " ") : "";
  const neighborhood = typeof record.neighborhood === "string" ? record.neighborhood.trim().replace(/\s+/g, " ") : "";
  const phone = typeof record.phone === "string" ? record.phone.trim().replace(/\s+/g, " ") : "";
  const website = typeof record.website === "string" ? record.website.trim() : "";
  const sourceUrl = typeof record.sourceUrl === "string" ? record.sourceUrl.trim() : "";
  const photoUrl = typeof record.photoUrl === "string" ? record.photoUrl.trim() : "";
  const photoAuthorized = record.photoAuthorized === true;
  const city = typeof record.city === "string" ? record.city.trim().replace(/\s+/g, " ") : "";
  const state = typeof record.state === "string" ? record.state.trim().toUpperCase() : "";
  const crefNumber = typeof record.crefNumber === "string" ? record.crefNumber.trim() : "";

  if (!sourceRecordId || sourceRecordId.length > 200) return { error: "Cada linha precisa de um source_record_id válido (até 200 caracteres)." } as const;
  if (name.length < 2 || name.length > 120) return { error: "Cada nome precisa ter entre 2 e 120 caracteres." } as const;
  if (!city || city.length > 100) return { error: `Informe uma cidade válida para ${name}.` } as const;
  if (!/^[A-Z]{2}$/.test(state)) return { error: `Informe o estado UF para ${name}.` } as const;
  if (!neighborhood || neighborhood.length > 100) return { error: `Informe um bairro válido para ${name}.` } as const;
  if (phone.length > 40 || (phone && !/^[+\d() .-]+$/.test(phone))) return { error: `Telefone inválido para ${name}.` } as const;
  if (website && !isHttpsUrl(website)) return { error: `O site de ${name} precisa usar HTTPS.` } as const;
  if (sourceUrl && !isHttpsUrl(sourceUrl)) return { error: `A URL de origem de ${name} precisa usar HTTPS.` } as const;
  if (photoUrl && !isHttpsUrl(photoUrl)) return { error: `A foto de ${name} precisa usar HTTPS.` } as const;
  if (photoUrl && !photoAuthorized) return { error: `A foto de ${name} exige confirmação de autorização de uso.` } as const;
  if (crefNumber.length > 40 || (crefNumber && !/^[A-Za-z0-9À-ÖØ-öø-ÿ./ -]+$/.test(crefNumber))) return { error: `O número de CREF de ${name} contém caracteres inválidos.` } as const;
  return { value: { sourceRecordId, name, city, state, neighborhood, phone, website, sourceUrl, photoUrl, photoAuthorized, crefNumber } } as const;
}

export function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

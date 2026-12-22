export type City = {
  slug: string;
  name: string;
  state: string;
  stateName: string;
  ibgeCode: string;
  neighborhoods: { slug: string; name: string }[];
};

export type Specialty = {
  slug: string;
  name: string;
  goal: string;
  summary: string;
  signals: string[];
};

export const cities: City[] = [
  {
    slug: "sao-paulo-sp",
    name: "São Paulo",
    state: "SP",
    stateName: "São Paulo",
    ibgeCode: "3550308",
    neighborhoods: [
      { slug: "tatuape", name: "Tatuapé" },
      { slug: "pinheiros", name: "Pinheiros" },
      { slug: "vila-mariana", name: "Vila Mariana" },
      { slug: "moema", name: "Moema" },
      { slug: "perdizes", name: "Perdizes" },
      { slug: "santana", name: "Santana" },
      { slug: "santo-amaro", name: "Santo Amaro" },
      { slug: "saude", name: "Saúde" },
      { slug: "itaim-bibi", name: "Itaim Bibi" },
      { slug: "bela-vista", name: "Bela Vista" },
    ],
  },
];

export const specialties: Specialty[] = [
  { slug: "emagrecimento", name: "Personal trainer para emagrecimento", goal: "Emagrecimento", summary: "Treinos com foco em gasto calórico, movimento contínuo e ajuste de rotina.", signals: ["Avaliação inicial", "Ajuste de rotina", "Acompanhamento de peso e medidas"] },
  { slug: "hipertrofia", name: "Personal trainer para hipertrofia", goal: "Hipertrofia", summary: "Planejamento de volume, carga e progressão para ganho de massa muscular.", signals: ["Divisão de treino", "Progressão de carga", "Técnica por exercício"] },
  { slug: "corrida", name: "Personal trainer para corrida", goal: "Corrida", summary: "Preparação para corridas de rua, provas e ganho de resistência com segurança.", signals: ["Plano por distância", "Condicionamento", "Prevenção de lesão"] },
  { slug: "funcional", name: "Personal trainer funcional", goal: "Funcional", summary: "Treinos de força, mobilidade e resistência aplicados às atividades do dia a dia.", signals: ["Movimento funcional", "Mobilidade", "Condicionamento geral"] },
  { slug: "iniciantes", name: "Personal trainer para iniciantes", goal: "Iniciantes", summary: "Primeiros passos com técnica segura, carga adequada e constância.", signals: ["Técnica segura", "Carga progressiva", "Acolhimento no primeiro treino"] },
];

export function getCity(slug: string) {
  return cities.find((city) => city.slug === slug);
}

export function getSpecialty(slug: string) {
  return specialties.find((specialty) => specialty.slug === slug);
}

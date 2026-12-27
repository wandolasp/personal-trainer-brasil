export type Trainer = {
  slug: string;
  name: string;
  city: string;
  state: string;
  neighborhood: string;
  specialty: string;
  goals: string[];
  format: string;
  price: string;
  priceAmount?: number;
  pricePeriod?: string;
  rating: string;
  reviews: number;
  initials: string;
  photoUrl?: string;
  tone: "coral" | "blue" | "green";
  cref: "Informado" | "Verificado" | "Não conferido" | "Não informado";
  bio: string;
  availability: string;
  claimStatus?: "unclaimed" | "claim_pending" | "claimed";
  crefCheckedAt?: string;
  crefSourceUrl?: string;
  sourceType?: "professional_submission" | "authorized_import";
};

export const trainers: Trainer[] = [
  {
    slug: "mariana-alves",
    name: "Mariana Alves",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Tatuapé",
    specialty: "Emagrecimento e funcional",
    goals: ["Emagrecimento", "Funcional", "Iniciantes"],
    format: "Presencial e online",
    price: "A partir de R$ 85",
    priceAmount: 85,
    rating: "4,9",
    reviews: 38,
    initials: "MA",
    tone: "coral",
    cref: "Verificado",
    bio: "Treinos funcionais e progressivos para quem quer emagrecer, ganhar disposição e construir uma rotina possível.",
    availability: "Manhã, tarde e noite",
  },
  {
    slug: "rafael-mendes",
    name: "Rafael Mendes",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Pinheiros",
    specialty: "Hipertrofia e musculação",
    goals: ["Hipertrofia", "Força", "Musculação"],
    format: "Academia e condomínio",
    price: "A partir de R$ 110",
    priceAmount: 110,
    rating: "4,8",
    reviews: 26,
    initials: "RM",
    tone: "blue",
    cref: "Verificado",
    bio: "Acompanhamento individual para quem quer evoluir na musculação com técnica, consistência e metas claras.",
    availability: "Manhã e noite",
  },
  {
    slug: "camila-rocha",
    name: "Camila Rocha",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Vila Mariana",
    specialty: "Corrida e condicionamento",
    goals: ["Corrida", "Condicionamento", "Iniciantes"],
    format: "Parque e online",
    price: "A partir de R$ 75",
    priceAmount: 75,
    rating: "5,0",
    reviews: 19,
    initials: "CR",
    tone: "green",
    cref: "Informado",
    bio: "Planos de treino para começar a correr, melhorar o condicionamento e alcançar sua próxima prova com segurança.",
    availability: "Manhã e fim de tarde",
  },
];

export function getTrainer(slug: string) {
  return trainers.find((trainer) => trainer.slug === slug);
}

export function getCityTrainers(city: string) {
  return trainers.filter((trainer) => trainer.city.toLowerCase() === city.toLowerCase());
}

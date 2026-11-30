export interface FlagshipEvent {
  id: string;
  title: string;
  type: string;
  year: string;
  desc: string;
  link: string;
  gradient: string;
  image: string;
}

export const flagshipEvents: FlagshipEvent[] = [
  {
    id: "01",
    title: "VentureX",
    type: "Competition",
    year: "2026",
    desc: "Think. Strategize. Innovate. Pitch. A surprise business problem, no AI, no internet.",
    link: "/events/venturex",
    gradient: "from-amber-400 to-yellow-300",
    image: "/venturex-poster.jpg",
  },
];

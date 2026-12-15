import type { RawQuestion } from "../types";
import { science } from "./science";
import { body } from "./body";
import { space } from "./space";
import { earth } from "./earth";
import { places } from "./places";
import { wonders } from "./wonders";
import { history } from "./history";
import { inventors } from "./inventors";
import { animals } from "./animals";
import { prehistoric } from "./prehistoric";
import { math } from "./math";
import { food } from "./food";

export const RAW_CATEGORIES: { id: string; name: string; emoji: string; questions: RawQuestion[] }[] = [
  { id: "science", name: "Weird Science & How It Works", emoji: "🧪", questions: science },
  { id: "body", name: "Gross & Amazing Human Body", emoji: "🫀", questions: body },
  { id: "space", name: "Solar System & Cosmic Oddities", emoji: "🪐", questions: space },
  { id: "earth", name: "Earth's Extremes, Rivers & Oceans", emoji: "🌊", questions: earth },
  { id: "places", name: "Continents, Landmarks & Famous Places", emoji: "🗺️", questions: places },
  { id: "wonders", name: "World Wonders & Human Ingenuity", emoji: "🏛️", questions: wonders },
  { id: "history", name: "Epic Fails & Weird History", emoji: "📜", questions: history },
  { id: "inventors", name: "Inventors, Explorers & World Changers", emoji: "🧭", questions: inventors },
  { id: "animals", name: "Animal Superpowers & Adaptations", emoji: "🦎", questions: animals },
  { id: "prehistoric", name: "Ecosystems & Prehistoric Giants", emoji: "🦖", questions: prehistoric },
  { id: "math", name: "Sneaky Math & Real-World Numbers", emoji: "🔢", questions: math },
  { id: "food", name: "Accidental Inventions & Food Science", emoji: "🍕", questions: food },
];

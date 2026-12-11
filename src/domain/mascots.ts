export const mascotSpecies = ["cat", "dog", "rabbit", "alligator", "fox"] as const;
export type MascotSpecies = typeof mascotSpecies[number];

export const mascotNames: Record<MascotSpecies, string> = {
  cat: "Gato", dog: "Cachorro", rabbit: "Coelhinho", alligator: "Jacarézinho", fox: "Raposinha",
};

export function parseMascotSpecies(value: string): MascotSpecies {
  return mascotSpecies.find(species => species === value) ?? "cat";
}

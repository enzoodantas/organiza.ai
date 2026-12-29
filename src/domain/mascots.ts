export const mascotSpecies = ["cat", "dog", "rabbit", "alligator", "fox", "macaw"] as const;
export type MascotSpecies = typeof mascotSpecies[number];

export const mascotNames: Record<MascotSpecies, string> = {
  cat: "Gato", dog: "Cachorro", rabbit: "Coelhinho", alligator: "Jacarézinho", fox: "Raposinha", macaw: "Arara colorida",
};

export function parseMascotSpecies(value: string): MascotSpecies {
  return mascotSpecies.find(species => species === value) ?? "cat";
}

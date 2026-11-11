export const mascotSpecies = ["cat", "dog", "rabbit", "alligator"] as const;
export type MascotSpecies = typeof mascotSpecies[number];

export const mascotNames: Record<MascotSpecies, string> = {
  cat: "Gato", dog: "Cachorro", rabbit: "Coelhinho", alligator: "Jacarézinho",
};

export function parseMascotSpecies(value: string): MascotSpecies {
  return mascotSpecies.find(species => species === value) ?? "cat";
}

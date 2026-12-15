export const PEOPLE = [
  { id: "gia", name: "Gia", source: "raw.jpg" },
  { id: "quang-anh", name: "Quang Anh", source: "raw2.jpeg" },
  { id: "duy", name: "Duy", source: "duy.jpeg" },
] as const;

export type PersonId = (typeof PEOPLE)[number]["id"];

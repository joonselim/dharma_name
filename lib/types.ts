export type BirthHour =
  | "zi"
  | "chou"
  | "yin"
  | "mao"
  | "chen"
  | "si"
  | "wu"
  | "wei"
  | "shen"
  | "you"
  | "xu"
  | "hai"
  | "unknown";

export interface BirthHourOption {
  value: BirthHour;
  label: string;
  range: string;
  animal: string;
}

export const BIRTH_HOURS: BirthHourOption[] = [
  { value: "zi", label: "Zi", range: "11 PM – 1 AM", animal: "Rat" },
  { value: "chou", label: "Chou", range: "1 – 3 AM", animal: "Ox" },
  { value: "yin", label: "Yin", range: "3 – 5 AM", animal: "Tiger" },
  { value: "mao", label: "Mao", range: "5 – 7 AM", animal: "Rabbit" },
  { value: "chen", label: "Chen", range: "7 – 9 AM", animal: "Dragon" },
  { value: "si", label: "Si", range: "9 – 11 AM", animal: "Snake" },
  { value: "wu", label: "Wu", range: "11 AM – 1 PM", animal: "Horse" },
  { value: "wei", label: "Wei", range: "1 – 3 PM", animal: "Goat" },
  { value: "shen", label: "Shen", range: "3 – 5 PM", animal: "Monkey" },
  { value: "you", label: "You", range: "5 – 7 PM", animal: "Rooster" },
  { value: "xu", label: "Xu", range: "7 – 9 PM", animal: "Dog" },
  { value: "hai", label: "Hai", range: "9 – 11 PM", animal: "Pig" },
  { value: "unknown", label: "I don't know", range: "", animal: "" },
];

export interface GenerateRequest {
  name: string;
  birthday: string;
  birthHour: BirthHour;
}

export interface DharmaName {
  hanja: string;
  korean: string;
  romanization: string;
  meaning_en: string;
  breakdown: { char: string; meaning: string }[];
  teaching: string;
}

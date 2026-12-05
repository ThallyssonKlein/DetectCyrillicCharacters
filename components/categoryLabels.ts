import type { Category } from "#lib/detect.ts";

export const CATEGORY_LABELS: Record<Category, string> = {
  cyrillic: "Cirílico",
  greek: "Grego",
  armenian: "Armênio",
  cherokee: "Cherokee",
  otherScript: "Outro alfabeto",
  unusualLatin: "Latino incomum",
  fullwidthOrStyled: "Largura total / estilizado",
  fakeSlash: "Barra falsa",
  invisibleOrControl: "Invisível / controle",
};

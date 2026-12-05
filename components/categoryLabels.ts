import type { Category } from "#lib/detect.ts";

export const CATEGORY_LABELS: Record<Category, string> = {
  cyrillic: "Cyrillic",
  greek: "Greek",
  armenian: "Armenian",
  cherokee: "Cherokee",
  otherScript: "Other alphabet",
  unusualLatin: "Unusual Latin",
  fullwidthOrStyled: "Fullwidth / styled",
  fakeSlash: "Fake slash",
  invisibleOrControl: "Invisible / control",
};

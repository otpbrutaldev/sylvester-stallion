import { ar } from "./ar";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { hi } from "./hi";
import { it } from "./it";
import { ja } from "./ja";
import { nl } from "./nl";
import { pl } from "./pl";
import { pt } from "./pt";
import { ru } from "./ru";
import { tr } from "./tr";
import { zh } from "./zh";
import type { Locale } from "./meta";

export * from "./meta";

/** The English dictionary defines the shape every locale must match. */
export type Dict = typeof en;

export const dictionaries: Record<Locale, Dict> = { en, es, fr, de, pt, it, nl, pl, ru, tr, ar, hi, zh, ja };

export function dict(locale: Locale): Dict {
  return dictionaries[locale] ?? en;
}

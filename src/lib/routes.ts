import { sectorKeys, tradeSlugs, taskSlugs, type Lang } from "./content";
export const servicePath = (i: number, j = -1) =>
  "services/" + tradeSlugs[i] + (j < 0 ? "" : "/" + taskSlugs[i][j]);
export const pages = [
  "",
  "about",
  "contact",
  "projects",
  "faq",
  "customer",
  "industries",
  ...sectorKeys.map((k) => "industries/" + k),
  "services",
  ...tradeSlugs.flatMap((_, i) => [
    servicePath(i),
    ...(taskSlugs[i] ?? []).map((_, j) => servicePath(i, j)),
  ]),
];
export type PageProps = { lang: Lang; path: string };

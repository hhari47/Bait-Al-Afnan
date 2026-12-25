import { sectorKeys, taskSlugs, tradeSlugs } from "./content";

export type Answers = Record<string, string[]>;
export const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
export const limits: Record<string, number> = {
  name: 120,
  email: 254,
  area: 300,
  tel: 32,
  notes: 1500,
  access: 500,
  company: 160,
};
export const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export function normalPhone(s: string) {
  const number = s
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[() -]/g, "");
  return /^\+?\d{7,15}$/.test(number) ? number : null;
}

const emirates = [
  "AE-DU",
  "AE-AZ",
  "AE-SH",
  "AE-AJ",
  "AE-RK",
  "AE-FU",
  "AE-UQ",
];
const plans = ["one-time", "annual", "both"];
const trades = tradeSlugs.slice(0, taskSlugs.length);
function record(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}
function option(index: string, list: string[]) {
  return /^\d$/.test(index) ? list[Number(index)] : undefined;
}

// Resolve the form's numeric options against our catalogue on the server.
// No caller-supplied status, receipt or customer identity is accepted.
export function parseRequest(input: unknown) {
  if (!record(input) || !record(input.answers)) return null;
  const { kind, lang, task, submissionId, answers } = input;
  if (
    Object.keys(input).some(
      (k) => !["kind", "lang", "task", "submissionId", "answers"].includes(k),
    ) ||
    (lang !== "ar" && lang !== "en") ||
    (kind !== "service" && kind !== "business" && kind !== "amc") ||
    typeof submissionId !== "string" ||
    !uuidPattern.test(submissionId)
  )
    return null;
  const single = kind === "service",
    business = kind === "business";
  const keys = [
    "emirate",
    "area",
    "name",
    "email",
    "tel",
    "notes",
    ...(single ? ["trade", "access"] : ["trades", "property"]),
    ...(business ? ["company", "plan"] : []),
  ];
  if (Object.keys(answers).some((k) => !keys.includes(k))) return null;
  const fields: Answers = {};
  for (const key of keys) {
    const values = answers[key] ?? (key === "access" ? [] : null);
    if (
      !Array.isArray(values) ||
      values.length > (key === "trades" ? 4 : 1) ||
      (!values.length && key !== "access")
    )
      return null;
    fields[key] = [];
    for (const value of values) {
      if (
        typeof value !== "string" ||
        !value.trim() ||
        value.includes("\0") ||
        value.length > (limits[key] ?? 1)
      )
        return null;
      fields[key].push(value.trim());
    }
  }
  const selected = single ? fields.trade : fields.trades;
  if (
    new Set(selected).size !== selected.length ||
    selected.some((i) => !option(i, trades))
  )
    return null;
  if (
    task !== null &&
    (!single ||
      typeof task !== "string" ||
      !taskSlugs[Number(selected[0])].includes(task))
  )
    return null;
  const area = option(fields.emirate[0], emirates);
  const property = single ? null : option(fields.property[0], sectorKeys);
  const plan = business ? option(fields.plan[0], plans) : null;
  const phone = normalPhone(fields.tel[0]);
  if (
    !area ||
    property === undefined ||
    plan === undefined ||
    !phone ||
    !validEmail(fields.email[0])
  )
    return null;
  return {
    p_submission_id: submissionId,
    p_kind: kind,
    p_language: lang,
    p_emirate: area,
    p_location: fields.area[0],
    p_contact_name: fields.name[0],
    p_email: fields.email[0],
    p_phone: phone,
    p_notes: fields.notes[0],
    p_services: selected.map((i) => tradeSlugs[Number(i)]),
    p_task_slug: task,
    p_access_notes: fields.access?.[0] ?? null,
    p_property_type: property,
    p_company: fields.company?.[0] ?? null,
    p_maintenance_plan: plan,
  };
}

import { extractYear } from "../../utils/format-date";

const STATUS_LABELS: Record<string, string> = {
  Released: "Lançado",
  "Post Production": "Pós-produção",
  "In Production": "Em produção",
  Planned: "Planejado",
  Rumored: "Rumor",
  Canceled: "Cancelado",
  "Returning Series": "Em exibição",
  Ended: "Finalizada",
  Pilot: "Piloto",
};

const DEPARTMENT_LABELS: Record<string, string> = {
  Acting: "Atuação",
  Directing: "Direção",
  Production: "Produção",
  Writing: "Roteiro",
  Camera: "Fotografia",
  Editing: "Edição",
  Sound: "Som",
  Art: "Direção de arte",
  "Costume & Make-Up": "Figurino e maquiagem",
  "Visual Effects": "Efeitos visuais",
  Crew: "Equipe técnica",
  Lighting: "Iluminação",
};

export function statusLabel(status?: string | null) {
  if (!status) return null;
  return STATUS_LABELS[status] ?? status;
}

export function departmentLabel(department?: string | null) {
  if (!department) return null;
  return DEPARTMENT_LABELS[department] ?? department;
}

/** "en" → "Inglês". Usa Intl, então cobre qualquer código ISO 639-1. */
export function languageName(code?: string | null) {
  if (!code) return null;
  try {
    const name = new Intl.DisplayNames(["pt-BR"], { type: "language" }).of(code);
    if (!name || name === code) return code.toUpperCase();
    return name.charAt(0).toLocaleUpperCase("pt-BR") + name.slice(1);
  } catch {
    return code.toUpperCase();
  }
}

/** Orçamento e receita no TMDB são em dólar. Zero significa "não informado". */
export function formatUsd(value?: number | null) {
  if (!value || value <= 0) return null;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "USD",
    notation: value >= 1_000_000 ? "compact" : "standard",
    maximumFractionDigits: value >= 1_000_000 ? 1 : 0,
  }).format(value);
}

export function formatRuntime(minutes?: number | null) {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}min`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}min`;
}

export function formatLongDate(date?: string | null) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function yearOf(date?: string | null) {
  return extractYear(date ?? undefined) || null;
}

export function getAge(birthday?: string | null, deathday?: string | null) {
  if (!birthday) return null;
  const birth = new Date(`${birthday}T12:00:00`);
  const end = deathday ? new Date(`${deathday}T12:00:00`) : new Date();
  if (Number.isNaN(birth.getTime()) || Number.isNaN(end.getTime())) return null;

  let age = end.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    end.getMonth() < birth.getMonth() ||
    (end.getMonth() === birth.getMonth() && end.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 ? age : null;
}

export function plural(count: number, singular: string, pluralForm: string) {
  return `${count.toLocaleString("pt-BR")} ${count === 1 ? singular : pluralForm}`;
}

/** Lista "A, B e C" em português. */
export function joinNames(names: (string | null | undefined)[]) {
  const clean = names.filter((name): name is string => !!name && name.trim() !== "");
  if (clean.length === 0) return null;
  return new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" }).format(clean);
}

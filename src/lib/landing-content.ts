import type { Institution } from "@/lib/app-settings";

export interface LcTeacher {
  name: string;
  name_bn?: string;
  role?: string;
  role_bn?: string;
  photo_url?: string;
}

export interface LcSuccess {
  name: string;
  name_bn?: string;
  result?: string;
  result_bn?: string;
  photo_url?: string;
  year?: string;
}

export interface LcGallery {
  url: string;
  caption?: string;
  caption_bn?: string;
}

export interface LcCalItem {
  date?: string;
  title?: string;
  title_bn?: string;
}

export interface LcFaq {
  q?: string;
  q_bn?: string;
  a?: string;
  a_bn?: string;
}

export interface LandingContent {
  teachers: LcTeacher[];
  successes: LcSuccess[];
  gallery: LcGallery[];
  calendar: LcCalItem[];
  faqs: LcFaq[];
}

export const EMPTY_LANDING: LandingContent = {
  teachers: [],
  successes: [],
  gallery: [],
  calendar: [],
  faqs: [],
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

/** Normalize the JSONB landing_content column into a typed structure. */
export function getLandingContent(
  institution: Institution | null | undefined,
): LandingContent {
  const raw = (institution?.landing_content ?? {}) as Record<string, unknown>;
  return {
    teachers: asArray<LcTeacher>(raw.teachers),
    successes: asArray<LcSuccess>(raw.successes),
    gallery: asArray<LcGallery>(raw.gallery),
    calendar: asArray<LcCalItem>(raw.calendar),
    faqs: asArray<LcFaq>(raw.faqs),
  };
}

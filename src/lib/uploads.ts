import { supabase } from "@/integrations/supabase/client";

// Signed URL lifetime for stored photo links (1 year).
export const PHOTO_SIGNED_TTL = 60 * 60 * 24 * 365;
// Short-lived signed URL for viewing sensitive documents (10 minutes).
export const DOC_SIGNED_TTL = 60 * 10;

function extOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "bin";
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40) || "file";
}

/**
 * Upload a profile photo to the private "photos" bucket and return a long-lived
 * signed URL that can be stored directly in a photo_url column.
 */
export async function uploadPhoto(
  folder: string,
  file: File,
): Promise<{ url: string; path: string }> {
  const path = `${folder}/${Date.now()}.${extOf(file.name)}`;
  const { error } = await supabase.storage
    .from("photos")
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage
    .from("photos")
    .createSignedUrl(path, PHOTO_SIGNED_TTL);
  if (signErr) throw signErr;
  return { url: data.signedUrl, path };
}

/**
 * Upload a public-facing website image (teacher photos, gallery, etc.) to the
 * private "website" bucket and return a long-lived signed URL. Signed URLs are
 * viewable by anonymous landing-page visitors because the token is embedded.
 */
export async function uploadWebsiteImage(
  folder: string,
  file: File,
): Promise<{ url: string; path: string }> {
  const path = `${folder}/${Date.now()}-${slugify(file.name)}.${extOf(file.name)}`;
  const { error } = await supabase.storage
    .from("website")
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage
    .from("website")
    .createSignedUrl(path, PHOTO_SIGNED_TTL);
  if (signErr) throw signErr;
  return { url: data.signedUrl, path };
}

/**
 * Upload a syllabus / lesson-plan file to the private "documents" bucket and
 * return a long-lived signed URL that can be stored in a file_url column.
 */
export async function uploadSyllabusFile(
  file: File,
): Promise<{ url: string; path: string }> {
  const path = `syllabus/${Date.now()}-${slugify(file.name)}.${extOf(file.name)}`;
  const { error } = await supabase.storage
    .from("documents")
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage
    .from("documents")
    .createSignedUrl(path, PHOTO_SIGNED_TTL);
  if (signErr) throw signErr;
  return { url: data.signedUrl, path };
}

/**
 * Upload a document (NID, birth certificate, etc.) to the private "documents"
 * bucket. Returns the storage path (kept in the DB) and file name.
 */
export async function uploadDocument(
  folder: string,
  file: File,
): Promise<{ path: string; fileName: string }> {
  const path = `${folder}/${Date.now()}-${slugify(file.name)}.${extOf(file.name)}`;
  const { error } = await supabase.storage
    .from("documents")
    .upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  return { path, fileName: file.name };
}

/** Create a short-lived signed URL to view/download a stored document. */
export async function getDocumentUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from("documents")
    .createSignedUrl(path, DOC_SIGNED_TTL);
  if (error) throw error;
  return data.signedUrl;
}

export async function removeDocument(path: string): Promise<void> {
  const { error } = await supabase.storage.from("documents").remove([path]);
  if (error) throw error;
}

export function isImageFile(name: string): boolean {
  return ["jpg", "jpeg", "png", "webp", "gif"].includes(extOf(name));
}

import type { NoteDraft } from '../api/noteApi';

export const ACCEPTED_EXTENSIONS = ['.txt', '.md', '.docx'];

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TITLE_LENGTH = 255;
const MAX_CONTENT_LENGTH = 1_000_000;

export class ImportError extends Error {}

const escapeHtml = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const textToHtml = (text: string): string =>
  text
    .split(/\r?\n/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');

async function wordToHtml(file: File): Promise<string> {
  // Loaded on demand because the converter is large and rarely needed
  const { default: mammoth } = await import('mammoth');
  const { value } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
  // Notes do not store images, and embedded ones would exceed the size limit
  return value.replace(/<img[^>]*>/g, '');
}

export async function fileToNote(file: File): Promise<NoteDraft> {
  const dot = file.name.lastIndexOf('.');
  const ext = file.name.slice(dot).toLowerCase();
  if (dot === -1 || !ACCEPTED_EXTENSIONS.includes(ext)) {
    throw new ImportError(`Only ${ACCEPTED_EXTENSIONS.join(', ')} allowed`);
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new ImportError('File is over 5 MB');
  }

  let content: string;
  try {
    content = ext === '.docx' ? await wordToHtml(file) : textToHtml(await file.text());
  } catch {
    throw new ImportError("Couldn't read the file");
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    throw new ImportError('Too much text for one note');
  }
  const title = file.name.slice(0, dot).trim().slice(0, MAX_TITLE_LENGTH) || 'Untitled';
  return { title, content };
}

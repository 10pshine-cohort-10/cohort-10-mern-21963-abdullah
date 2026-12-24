import type { NoteDraft } from '../api/noteApi';

export const ACCEPTED_EXTENSIONS = ['.txt', '.md', '.docx'];

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TITLE_LENGTH = 255;
const MAX_CONTENT_LENGTH = 1_000_000;

export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ImportError';
  }
}

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function textToHtml(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
}

async function wordToHtml(file: File): Promise<string> {
  try {
    // Loaded on demand because the converter is large and rarely needed
    const { default: mammoth } = await import('mammoth');
    const { value } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
    // Notes do not store images, and embedded ones would exceed the size limit
    return value.replace(/<img[^>]*>/g, '');
  } catch {
    throw new ImportError('This Word document could not be read');
  }
}

export async function fileToNote(file: File): Promise<NoteDraft> {
  const dot = file.name.lastIndexOf('.');
  const extension = file.name.slice(dot).toLowerCase();
  if (dot === -1 || !ACCEPTED_EXTENSIONS.includes(extension)) {
    throw new ImportError(`Only ${ACCEPTED_EXTENSIONS.join(', ')} files can be imported`);
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new ImportError('The file is larger than 5 MB');
  }

  try {
    const content = extension === '.docx' ? await wordToHtml(file) : textToHtml(await file.text());
    if (content.length > MAX_CONTENT_LENGTH) {
      throw new ImportError('The file has too much text for one note');
    }
    const title = file.name.slice(0, dot).trim().slice(0, MAX_TITLE_LENGTH) || 'Untitled';
    return { title, content };
  } catch (err) {
    throw err instanceof ImportError ? err : new ImportError('The file could not be read');
  }
}

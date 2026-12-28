import { useStore } from '../storage/store';
import { processImage } from './process';

export async function uploadFiles(files: Iterable<File>, section: string | null = null, category = 'Moodboard') {
  const ids: string[] = [];
  const errors: string[] = [];
  for (const file of files) {
    try {
      const { blob, ...meta } = await processImage(file);
      ids.push(await useStore.getState().addImage(blob, { ...meta, section, category }));
    } catch (e) {
      errors.push(e instanceof Error ? e.message : `${file.name}: could not be saved.`);
    }
  }
  return { ids, errors };
}

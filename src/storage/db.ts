import { openDB, type IDBPDatabase } from 'idb';
import type { Project } from '../types';

/**
 * Local persistence. Everything that touches IndexedDB lives here so it can
 * later be swapped for (or synced with) a cloud backend.
 */
let dbp: Promise<IDBPDatabase> | null = null;
const db = () =>
  (dbp ??= openDB('atelier-studio', 1, {
    upgrade(d) {
      d.createObjectStore('projects');
      d.createObjectStore('images');
    },
  }));

const KEY = 'current';

export const loadProject = async (): Promise<Project | undefined> => (await db()).get('projects', KEY);
export const saveProject = async (p: Project) => void (await (await db()).put('projects', p, KEY));
export const putImage = async (id: string, blob: Blob) => void (await (await db()).put('images', blob, id));
export const getImage = async (id: string): Promise<Blob | undefined> => (await db()).get('images', id);
export const deleteImage = async (id: string) => void (await (await db()).delete('images', id));
export const clearAll = async () => {
  const d = await db();
  await d.clear('projects');
  await d.clear('images');
};

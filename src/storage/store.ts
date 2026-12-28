import { create } from 'zustand';
import type { FieldValue, ImageMeta, Page, Project } from '../types';
import * as db from './db';
import { uid } from '../components/uid';

export const emptyProject = (): Project => ({
  version: 1,
  basics: { name: '', year: 2027, location: '', intention: '' },
  aestheticId: 'editorial-luxury',
  overrides: {},
  responses: {},
  images: [],
  includeBlank: true,
  lastSection: null,
  magazine: null,
});

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

interface Store {
  project: Project;
  urls: Record<string, string>;
  ready: boolean;
  loadError: string | null;
  saveState: SaveState;
  hydrate: () => Promise<void>;
  update: (fn: (p: Project) => Project) => void;
  setResponse: (section: string, key: string, value: FieldValue) => void;
  updatePages: (fn: (pages: Page[]) => Page[]) => void;
  updatePage: (uid: string, fn: (p: Page) => Page) => void;
  addImage: (blob: Blob, meta: Omit<ImageMeta, 'id' | 'createdAt'>) => Promise<string>;
  replaceImage: (id: string, blob: Blob, meta: Pick<ImageMeta, 'name' | 'width' | 'height'>) => Promise<void>;
  removeImage: (id: string) => Promise<void>;
  updateImage: (id: string, patch: Partial<ImageMeta>) => void;
  reset: () => Promise<void>;
}

let timer: ReturnType<typeof setTimeout> | undefined;
let pending = false;

async function flush() {
  clearTimeout(timer);
  if (!pending) return;
  pending = false;
  try {
    await db.saveProject(useStore.getState().project);
    if (!pending) useStore.setState({ saveState: 'saved' });
  } catch (e) {
    console.error(e);
    useStore.setState({ saveState: 'error' });
  }
}

function scheduleSave() {
  pending = true;
  useStore.setState({ saveState: 'saving' });
  clearTimeout(timer);
  timer = setTimeout(flush, 350);
}

export const useStore = create<Store>((set, get) => ({
  project: emptyProject(),
  urls: {},
  ready: false,
  loadError: null,
  saveState: 'idle',

  async hydrate() {
    try {
      const saved = await db.loadProject();
      const project = saved ? { ...emptyProject(), ...saved } : emptyProject();
      const urls: Record<string, string> = {};
      await Promise.all(
        project.images.map(async (m) => {
          const blob = await db.getImage(m.id);
          if (blob) urls[m.id] = URL.createObjectURL(blob);
        }),
      );
      set({ project, urls, ready: true });
    } catch (e) {
      console.error(e);
      set({
        ready: true,
        loadError: 'Your browser blocked local storage, so work cannot be saved. Leave private browsing and reload.',
      });
    }
  },

  update(fn) {
    set({ project: fn(get().project) });
    scheduleSave();
  },

  setResponse(section, key, value) {
    get().update((p) => ({
      ...p,
      responses: { ...p.responses, [section]: { ...p.responses[section], [key]: value } },
    }));
  },

  updatePages(fn) {
    get().update((p) => (p.magazine ? { ...p, magazine: { ...p.magazine, pages: fn(p.magazine.pages) } } : p));
  },

  updatePage(id, fn) {
    get().updatePages((pages) => pages.map((pg) => (pg.uid === id ? { ...fn(pg), edited: true } : pg)));
  },

  async addImage(blob, meta) {
    const id = uid();
    await db.putImage(id, blob);
    set({ urls: { ...get().urls, [id]: URL.createObjectURL(blob) } });
    get().update((p) => ({ ...p, images: [...p.images, { ...meta, id, createdAt: Date.now() }] }));
    return id;
  },

  async replaceImage(id, blob, meta) {
    await db.putImage(id, blob);
    const old = get().urls[id];
    set({ urls: { ...get().urls, [id]: URL.createObjectURL(blob) } });
    if (old) URL.revokeObjectURL(old);
    get().updateImage(id, meta);
  },

  async removeImage(id) {
    await db.deleteImage(id);
    const { [id]: old, ...urls } = get().urls;
    if (old) URL.revokeObjectURL(old);
    set({ urls });
    get().update((p) => ({ ...p, images: p.images.filter((i) => i.id !== id) }));
  },

  updateImage(id, patch) {
    get().update((p) => ({ ...p, images: p.images.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  },

  async reset() {
    clearTimeout(timer);
    pending = false;
    await db.clearAll();
    Object.values(get().urls).forEach(URL.revokeObjectURL);
    set({ project: emptyProject(), urls: {}, saveState: 'idle' });
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => void flush());
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && void flush());
}

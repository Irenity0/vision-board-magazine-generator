export type GroupValue = Record<string, string | string[]>;
export type FieldValue = string | string[] | number | GroupValue[];
export type Responses = Record<string, Record<string, FieldValue>>;

export interface Basics {
  name: string;
  year: number;
  location: string;
  intention: string;
}

export interface ImageMeta {
  id: string;
  name: string;
  width: number;
  height: number;
  category: string;
  section: string | null;
  createdAt: number;
}

/** A picture placed on a page. x/y are the focal point in percent, zoom >= 1. */
export interface Slot {
  imageId: string | null;
  x: number;
  y: number;
  zoom: number;
}

export interface Group {
  label: string;
  text: string;
  items: string[];
}

export interface PageContent {
  kicker: string;
  title: string;
  subtitle: string;
  body: string;
  quote: string;
  caption: string;
  items: string[];
  groups: Group[];
}

export type LayoutId =
  | 'cover' | 'cover-framed' | 'cover-minimal'
  | 'title' | 'contents'
  | 'divider' | 'divider-split'
  | 'full-bleed' | 'feature' | 'letter' | 'collage' | 'moodboard'
  | 'typography' | 'statement'
  | 'goals' | 'journal' | 'checklist' | 'timeline' | 'reflection' | 'columns'
  | 'gallery' | 'bingo' | 'months' | 'balance';

export interface Page {
  uid: string;
  /** Stable identity across regenerations, e.g. "brain-dump:0". */
  key: string;
  sectionId: string;
  layout: LayoutId;
  content: PageContent;
  slots: Slot[];
  edited: boolean;
}

export interface ThemeOverrides {
  bg?: string;
  primary?: string;
  secondary?: string;
  accent?: string;
  headingFont?: string;
  bodyFont?: string;
}

export interface Magazine {
  pages: Page[];
  generatedAt: number;
}

export interface Project {
  version: 1;
  basics: Basics;
  aestheticId: string;
  overrides: ThemeOverrides;
  responses: Responses;
  images: ImageMeta[];
  includeBlank: boolean;
  lastSection: string | null;
  magazine: Magazine | null;
}

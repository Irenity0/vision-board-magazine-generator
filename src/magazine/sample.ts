/** Demonstration content for the landing and aesthetic previews only. Never used in a user's magazine. */
import type { Page } from '../types';
import { emptyContent, emptySlot, padSlots } from './generate';

/* Original vector still lifes, so previews need no external photography. */
const art = (body: string, bg: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1100' viewBox='0 0 800 1100'><defs><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='2'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .4 0 0 0 .35 0'/></filter><filter id='b'><feGaussianBlur stdDeviation='22'/></filter></defs><rect width='800' height='1100' fill='${bg}'/>${body}<rect width='800' height='1100' filter='url(#g)' opacity='.5'/></svg>`)}`;

export const ART: Record<string, string> = {
  arch: art(`<path d='M180 1100V500a220 220 0 0 1 440 0v600z' fill='#8f4a32'/><path d='M250 1100V520a150 150 0 0 1 300 0v580z' fill='#c9825c'/><circle cx='400' cy='560' r='92' fill='#f1d9b5'/><path d='M0 900h800v200H0z' fill='#5e3023'/><path d='M430 900l260 200H470z' fill='#3b1d16' opacity='.45' filter='url(#b)'/>`, '#d8b699'),
  vase: art(`<path d='M0 760h800v340H0z' fill='#b9ab95'/><ellipse cx='520' cy='830' rx='230' ry='34' fill='#4a3f31' opacity='.4' filter='url(#b)'/><path d='M345 420h70c-6 60 0 90 40 130 60 62 52 200-22 270H328c-74-70-82-208-22-270 40-40 46-70 39-130z' fill='#2f342b'/><path d='M380 430C370 300 300 240 230 190M380 430c10-160 80-230 130-290M380 430c-4-120 8-170 2-260' stroke='#4b4a33' stroke-width='6' fill='none'/><g fill='#f4ecdc'><circle cx='230' cy='188' r='30'/><circle cx='514' cy='136' r='40'/><circle cx='382' cy='166' r='24'/></g>`, '#d9d0bf'),
  sea: art(`<circle cx='560' cy='300' r='120' fill='#f3dfbe'/><path d='M0 560h800v540H0z' fill='#49636b'/><path d='M0 640q200-30 400 0t400 0v460H0z' fill='#35505a'/><path d='M0 860q240-90 470-20t330 0v260H0z' fill='#cdb391'/><path d='M500 560h120l-20 420h-60z' fill='#f3dfbe' opacity='.22'/>`, '#c3cbc6'),
  linen: art(`<path d='M0 0h420L250 1100H0z' fill='#e9e1d2'/><path d='M420 0h90L340 1100h-90z' fill='#c8bba5' filter='url(#b)'/><circle cx='560' cy='720' r='160' fill='#a7432b'/><ellipse cx='600' cy='885' rx='190' ry='30' fill='#3d2a20' opacity='.35' filter='url(#b)'/><path d='M505 558q40-90 120-90-10 90-120 90z' fill='#4d5638'/>`, '#d3c7b2'),
  hill: art(`<circle cx='250' cy='330' r='100' fill='#efe3c0'/><path d='M0 640q220-190 470-40t330-30v530H0z' fill='#8b9270'/><path d='M0 780q260-130 500 10t300-20v330H0z' fill='#5f6a4a'/><path d='M0 930q300-80 800 20v150H0z' fill='#3d452f'/><path d='M590 560v-190M590 370q-45 60 0 190 45-130 0-190z' fill='#333a27' stroke='#333a27' stroke-width='5'/>`, '#d6d8c3'),
  night: art(`<circle cx='400' cy='430' r='250' fill='#ff3d8b' opacity='.75' filter='url(#b)'/><circle cx='400' cy='430' r='200' fill='#2a1650'/><g stroke='#3ff2e0' stroke-width='3'>${[0, 1, 2, 3, 4, 5].map((i) => `<path d='M0 ${700 + i * i * 14}h800'/>`).join('')}<path d='M400 700L-100 1100M400 700l500 400M400 700L200 1100M400 700l200 400'/></g>`, '#0f0b1f'),
};

const mk = (key: string, layout: Page['layout'], c: Partial<Page['content']>, imgs: string[] = []): Page => ({
  uid: key, key, sectionId: key, layout, edited: false,
  content: emptyContent(c),
  slots: padSlots(imgs.map((i) => emptySlot(i)), layout),
});

export const SAMPLE_PAGES: Page[] = [
  mk('s-cover', 'cover', { title: 'Margaux', kicker: 'The year of devotion', quote: 'A slower, braver year', subtitle: 'On studio mornings, long walks and beginning again', caption: 'Edited by Margaux' }, ['arch']),
  mk('s-letter', 'letter', { kicker: 'No. 10', title: 'Letter From the Editor', subtitle: 'Dear you,', body: 'By the time you read this, I hope the mornings belong to you again. I hope you made the thing before you checked what anyone else was making.\nYou did not need to become someone new. You needed more room for the person who was already there, patient and a little stubborn, waiting with the window open.\nKeep the Sunday walks. Keep the fresh flowers. Keep your word to yourself, especially the small ones.', quote: 'With love and patience', caption: 'To be reread in 2028' }, ['vase']),
  mk('s-collage', 'collage', { kicker: 'No. 13', title: 'World Building', body: 'Linen curtains, a long oak table, the radio low. Salt in the air on weekends.' }, ['sea', 'linen', 'hill', 'vase']),
  mk('s-word', 'typography', { kicker: 'No. 11', title: 'Devotion', subtitle: 'Would the devoted version of me do this?', groups: [{ label: 'What it means', text: 'Choosing the same few things, again and again, with care.', items: [] }, { label: 'Daily', text: 'One unhurried hour for the work that matters.', items: [] }] }),
  mk('s-day', 'timeline', { kicker: 'No. 14', title: 'A Day in My Life', groups: [{ label: '6:30', text: 'I wake without an alarm and open the window.', items: [] }, { label: '8:00', text: 'Coffee, three pages, then the studio while the light is soft.', items: [] }, { label: '13:00', text: 'Lunch outside. My phone stays in the drawer.', items: [] }, { label: '22:00', text: 'I read until the lamp feels heavy.', items: [] }] }, ['linen']),
  mk('s-full', 'full-bleed', { kicker: 'Second Semester · April — June', title: 'Bloom', subtitle: 'Say yes to the open door' }, ['hill']),
];

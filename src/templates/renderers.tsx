import type { ComponentType } from 'react';
import type { LayoutId } from '../types';
import { Body, Fit, Frame, GroupBlock, Heading, Item, Items, Lines, Ornament, T, titleSize, usePage } from './parts';

const useContent = () => usePage().page.content;
const numeralClass = (s: string) => (s.length <= 4 ? 'numeral' : 'script');

/* ---------- covers & openers ---------- */

function Masthead({ width = 690 }: { width?: number }) {
  const c = useContent();
  const longest = Math.max(3, ...c.title.split(/\s+/).map((w) => w.length));
  return <T f="title" as="h1" className="masthead" style={{ fontSize: Math.min(190, Math.round(width / (longest * 0.76))) }}>{c.title}</T>;
}

function CoverLines() {
  const c = useContent();
  return (
    <div className="cover-lines">
      <T f="kicker" className="kicker">{c.kicker}</T>
      <T f="quote" as="h2" style={{ fontSize: titleSize(c.quote, 52, 560) }}>{c.quote}</T>
      <T f="subtitle" className="standfirst">{c.subtitle}</T>
      <T f="caption" className="kicker">{c.caption}</T>
    </div>
  );
}

function Cover() {
  const { page, urls, year } = usePage();
  const has = Boolean(page.slots[0]?.imageId && urls[page.slots[0].imageId]);
  return (
    <div className={`cover-full${has ? ' has-image' : ''}`}>
      <Frame i={0} className="bleed" />
      {!has && <div className="cover-year">{String(year).slice(2)}</div>}
      <div className="veil" />
      <div className="cover-top"><Masthead /><div className="cover-meta"><span>The personal issue</span><span>{year}</span></div></div>
      <CoverLines />
    </div>
  );
}

function CoverFramed() {
  const { year } = usePage();
  return (
    <div className="cover-framed pad">
      <div className="cover-meta ruled"><span>The personal issue</span><Ornament /><span>{year}</span></div>
      <Masthead width={640} />
      <Frame i={0} className="cover-window" />
      <CoverLines />
    </div>
  );
}

function CoverMinimal() {
  const { year } = usePage();
  return (
    <div className="cover-minimal pad">
      <div className="cover-meta"><T f="title" as="span">{useContent().title}</T><span>No. {String(year).slice(2)}</span></div>
      <CoverLines />
      <Frame i={0} className="cover-window" />
    </div>
  );
}

function TitlePage() {
  const c = useContent();
  return (
    <div className="pad title-page">
      <T f="kicker" className="kicker">{c.kicker}</T>
      <div>
        <Ornament />
        <T f="title" as="h1" style={{ fontSize: titleSize(c.title, 108, 620) }}>{c.title}</T>
        <T f="subtitle" className="standfirst">{c.subtitle}</T>
        <T f="quote" className="script">{c.quote}</T>
      </div>
      <Body className="colophon" />
    </div>
  );
}

function Contents() {
  const { toc } = usePage();
  return (
    <div className="pad column">
      <Heading size={84} />
      <Fit className="toc" max={1}>
        {toc.map((e, i) => (
          <div key={`${e.title}-${e.page}`}>
            {(i === 0 || toc[i - 1].phase !== e.phase) && e.phase > 0 && <h3>Part {['I', 'II', 'III', 'IV', 'V', 'VI'][e.phase - 1]}</h3>}
            <p><span>{e.title}</span><i /><b>{e.page}</b></p>
          </div>
        ))}
      </Fit>
    </div>
  );
}

function Divider() {
  const { page, urls, edit } = usePage();
  const c = page.content;
  const has = Boolean(page.slots[0]?.imageId && urls[page.slots[0].imageId]);
  return (
    <div className={`divider${has ? ' has-image' : ''}`}>
      {has && <><Frame i={0} className="bleed" /><div className="veil" /></>}
      <div className="divider-inner">
        <T f="kicker" className="kicker">{c.kicker}</T>
        <T f="quote" className={numeralClass(c.quote)}>{c.quote}</T>
        <div>
          <T f="title" as="h1" style={{ fontSize: titleSize(c.title, 92, 600) }}>{c.title}</T>
          <Ornament />
          <T f="subtitle" className="standfirst">{c.subtitle}</T>
          <Body className="intro" />
        </div>
      </div>
      {!has && edit && <Frame i={0} className="divider-add" />}
    </div>
  );
}

function DividerSplit() {
  const c = useContent();
  return (
    <div className="divider-split">
      <Frame i={0} className="bleed-top" label={c.quote.length <= 4 ? c.quote : ''} />
      <div className="split-text">
        <T f="kicker" className="kicker">{c.kicker}</T>
        <T f="title" as="h1" style={{ fontSize: titleSize(c.title, 78, 620) }}>{c.title}</T>
        <T f="subtitle" className="standfirst">{c.subtitle}</T>
        <Body className="intro" />
        <T f="quote" className={numeralClass(c.quote)}>{c.quote}</T>
      </div>
    </div>
  );
}

function FullBleed() {
  const c = useContent();
  const { page, urls } = usePage();
  const has = Boolean(page.slots[0]?.imageId && urls[page.slots[0].imageId]);
  return (
    <div className={`full${has ? ' has-image' : ''}`}>
      <Frame i={0} className="bleed" />
      <div className="veil" />
      {!has && c.quote.length <= 4 && <div className="full-mark">{c.quote}</div>}
      <div className="full-text">
        <T f="kicker" className="kicker">{c.kicker}</T>
        <T f="title" as="h2" style={{ fontSize: titleSize(c.title, 84, 650) }}>{c.title}</T>
        <T f="subtitle" className="standfirst">{c.subtitle}</T>
        <Body className="intro" />
        <T f="caption" className="caption">{c.caption}</T>
      </div>
    </div>
  );
}

/* ---------- editorial ---------- */

/** Which picture slots actually hold a photograph. */
function useFilled(n: number) {
  const { page, urls } = usePage();
  return Array.from({ length: n }, (_, i) => i).filter((i) => urls[page.slots[i]?.imageId ?? '']);
}

function Feature() {
  const c = useContent();
  return (
    <div className="feature">
      <Frame i={0} className="feature-image" label={c.kicker} />
      <div className="pad column feature-body">
        <Heading size={60} />
        <Fit className="cols-2" max={1.05}>
          <div>
            <Body className="copy drop" />
            <Items />
            {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} />)}
            {!c.body && !c.items.length && !c.groups.length && <Lines n={8} />}
          </div>
        </Fit>
      </div>
      <T f="caption" className="side-caption">{c.caption}</T>
    </div>
  );
}

function Letter() {
  const c = useContent();
  const { edit } = usePage();
  const portrait = useFilled(1).length > 0 || Boolean(edit);
  return (
    <div className="letter pad">
      <aside>
        <T f="kicker" className="kicker">{c.kicker}</T>
        {portrait && <Frame i={0} className="portrait" />}
        <T f="caption" className="caption">{c.caption}</T>
        <Ornament />
      </aside>
      <div className="column">
        <T f="title" as="h2" className="title" style={{ fontSize: titleSize(c.title, 54, 400) }}>{c.title}</T>
        <Fit className="letter-body">
          <div>
            <T f="subtitle" className="script greeting">{c.subtitle}</T>
            <Body className="copy drop" />
            <Items />
            {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} />)}
            {!c.body && <Lines n={18} />}
            <T f="quote" className="script signoff">{c.quote}</T>
          </div>
        </Fit>
      </div>
    </div>
  );
}

function Collage() {
  const c = useContent();
  const filled = useFilled(4);
  const shown = filled.length ? filled : [0, 1, 2, 3];
  return (
    <div className={`collage n${shown.length}`}>
      {shown.map((slot, k) => <Frame key={slot} i={slot} className={`c${k}`} />)}
      <div className="c-text">
        <Heading size={56} />
        <Fit className="c-copy" max={1.1}>
          <div>
            <Body />
            <Items />
            {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} lines={2} />)}
          </div>
        </Fit>
      </div>
      <T f="caption" className="c-caption caption">{c.caption}</T>
    </div>
  );
}

function Moodboard() {
  const c = useContent();
  const filled = useFilled(6);
  const shown = filled.length ? filled : [0, 1, 2, 3, 4, 5];
  return (
    <div className="pad column">
      <Heading size={58} />
      <div className={`mood-grid n${shown.length}`}>
        {shown.map((slot, k) => <Frame key={slot} i={slot} className={`m${k}`} />)}
      </div>
      <Fit className="mood-notes" max={1.2}>
        <div>
          {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} lines={1} />)}
          <Body /><Items />
        </div>
      </Fit>
    </div>
  );
}

function Typography() {
  const c = useContent();
  return (
    <div className="pad column typo">
      <T f="kicker" className="kicker">{c.kicker}</T>
      <T f="title" as="h1" style={{ fontSize: titleSize(c.title, 150, 660) }}>{c.title}</T>
      <Ornament />
      <T f="subtitle" className="pull">{c.subtitle}</T>
      <Fit className="typo-body">
        <div className={c.groups.length > 1 ? 'cols-2' : undefined}>
          <Body />
          <Items />
          {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} />)}
        </div>
      </Fit>
      <T f="quote" className="script">{c.quote}</T>
    </div>
  );
}

function Statement() {
  const c = useContent();
  return (
    <div className="statement">
      <div className="pad column">
        <Heading size={64} />
        <Fit className="statement-body" max={1.15}>
          <div>
            <Body className="big" />
            {!c.body && !c.groups.length && <Lines n={9} />}
            <T f="quote" className="script">{c.quote}</T>
            <Items />
            {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} />)}
          </div>
        </Fit>
      </div>
    </div>
  );
}

const Notes = () => <div className="notes"><span className="kicker">Notes</span></div>;

function Columns() {
  const c = useContent();
  const { page, urls, edit } = usePage();
  const showImage = edit || Boolean(page.slots[0]?.imageId && urls[page.slots[0].imageId]);
  return (
    <div className="pad column">
      <Heading size={64} />
      {showImage && <Frame i={0} className="band" />}
      <Fit className="hug">
        <div className={c.groups.length === 3 && !showImage ? 'cols-3' : c.groups.length === 1 ? undefined : 'cols-2'}>
          <Body />
          <Items />
          {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} lines={showImage ? 3 : 6} />)}
        </div>
      </Fit>
      <Notes />
      <T f="caption" className="caption">{c.caption}</T>
    </div>
  );
}

/* ---------- planning & journal ---------- */

function Goals() {
  const c = useContent();
  return (
    <div className="pad column">
      <Heading size={58} />
      <Fit className="goals">
        <div>
          <Body />
          <Items boxes />
          {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} numbered lines={3} />)}
        </div>
      </Fit>
    </div>
  );
}

function Journal() {
  const c = useContent();
  return (
    <div className="pad column">
      <Heading size={54} />
      {c.groups.length === 4 && !c.body ? (
        <Fit className="quadrants" max={1.05}>
          <div>
            {c.groups.map((g, i) => <div key={i} data-cell><GroupBlock g={g} index={i} lines={8} /></div>)}
          </div>
        </Fit>
      ) : (
        <Fit className="ruled-copy">
          <div>
            <Body className="copy drop" />
            <Items />
            {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} />)}
            {!c.body && !c.items.length && !c.groups.length && <Lines n={20} />}
          </div>
        </Fit>
      )}
    </div>
  );
}

function Checklist() {
  const c = useContent();
  const { page, urls, edit } = usePage();
  const showImage = edit || Boolean(page.slots[0]?.imageId && urls[page.slots[0].imageId]);
  return (
    <div className="pad column">
      <Heading size={64} />
      <Fit className="hug">
        <div className={c.items.length > 12 ? 'cols-2' : undefined}>
          <Body />
          <Items boxes />
          {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} boxes lines={4} />)}
          {!c.body && !c.items.length && !c.groups.length && <Lines n={18} />}
        </div>
      </Fit>
      <Notes />
      {showImage && <Frame i={0} className="band band-bottom" />}
    </div>
  );
}

function Timeline() {
  const c = useContent();
  const { page, urls, edit } = usePage();
  const showImage = edit || Boolean(page.slots[0]?.imageId && urls[page.slots[0].imageId]);
  return (
    <div className="pad column">
      <Heading size={62} />
      <div className={`timeline-wrap${showImage ? ' with-image' : ''}`}>
        <Fit className="timeline" max={1.15}>
          <div>
            <Body /><Items />
            {c.groups.map((g, i) => (
              <div className="moment" key={i}><GroupBlock g={g} index={i} /></div>
            ))}
            {!c.body && !c.items.length && !c.groups.length &&
              [1, 2, 3, 4, 5].map((n) => <div className="moment" key={n}><Lines n={3} /></div>)}
          </div>
        </Fit>
        {showImage && <Frame i={0} className="timeline-image" />}
      </div>
    </div>
  );
}

function Reflection() {
  const c = useContent();
  return (
    <div className="pad column">
      <Heading size={58} center />
      <Fit className="reflection">
        <div>
          <Body />
          <Items />
          {c.groups.map((g, i) => <GroupBlock key={i} g={g} index={i} lines={3} />)}
          {!c.body && !c.items.length && !c.groups.length && <Lines n={16} />}
        </div>
      </Fit>
    </div>
  );
}

/* ---------- galleries & games ---------- */

function Gallery() {
  const c = useContent();
  const filled = useFilled(6);
  const used = [0, 1, 2, 3, 4, 5].filter((i) => filled.includes(i) || c.groups[i]?.label || c.groups[i]?.text);
  const shown = used.length ? used : [0, 1, 2, 3];
  return (
    <div className="pad column">
      <Heading size={60} />
      <Body /><Items />
      <div className={`gallery n${shown.length}`}>
        {shown.map((i) => {
          const g = c.groups[i];
          return (
            <figure key={i}>
              <Frame i={i} />
              <figcaption>
                <span className="fig-num">Fig. {i + 1}</span>
                {g?.label && <T f={`group.${i}`} as="h3">{g.label}</T>}
                {g?.text && <T f={`group.${i}`}>{g.text}</T>}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

function Bingo() {
  const c = useContent();
  return (
    <div className="pad column">
      <Heading size={72} center />
      <Fit className="bingo" max={1.1}>
        <div className="bingo-grid">
          {Array.from({ length: 25 }, (_, i) => (
            <div key={i} data-cell className={i % 2 ? 'alt' : undefined}>
              <T f="items" as="span">{c.items[i]}</T>
            </div>
          ))}
        </div>
      </Fit>
      <Body className="intro center" />
    </div>
  );
}

function Months() {
  const c = useContent();
  return (
    <div className="pad column">
      <Heading size={54} />
      <div className="months">
        {Array.from({ length: 12 }, (_, i) => (
          <figure key={i}>
            <Frame i={i} />
            <figcaption>
              <T f={`group.${i}`} as="h3">{c.groups[i]?.label}</T>
              <T f={`group.${i}`} as="span">{c.groups[i]?.text}</T>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function Balance() {
  const c = useContent();
  return (
    <div className="pad column">
      <Heading size={62} />
      <Body />
      <Fit className="balance">
        <div>
          {c.groups.map((g, i) => {
            const score = Math.max(0, Math.min(10, parseInt(g.items[0] ?? '', 10) || 0));
            return (
              <T key={i} f={`group.${i}`} className="bal-row">
                <div className="bal-head"><h3>{g.label}</h3><b>{score || '—'}<small>/10</small></b></div>
                <div className="bal-scale">{Array.from({ length: 10 }, (_, k) => <i key={k} className={k < score ? 'on' : ''} />)}</div>
                {g.text ? <p>{g.text}</p> : <Lines n={1} />}
              </T>
            );
          })}
          {c.items.map((x, i) => <p key={i}><Item text={x} /></p>)}
        </div>
      </Fit>
    </div>
  );
}

export const RENDERERS: Record<LayoutId, ComponentType> = {
  cover: Cover, 'cover-framed': CoverFramed, 'cover-minimal': CoverMinimal,
  title: TitlePage, contents: Contents,
  divider: Divider, 'divider-split': DividerSplit,
  'full-bleed': FullBleed, feature: Feature, letter: Letter, collage: Collage, moodboard: Moodboard,
  typography: Typography, statement: Statement, columns: Columns,
  goals: Goals, journal: Journal, checklist: Checklist, timeline: Timeline, reflection: Reflection,
  gallery: Gallery, bingo: Bingo, months: Months, balance: Balance,
};

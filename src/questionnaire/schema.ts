/** The guided journal, as data. The UI and the generator both read from here. */

export type SubField =
  | { type: 'text' | 'long'; key: string; label: string; placeholder?: string }
  | { type: 'list'; key: string; label: string; placeholder?: string; max?: number }
  | { type: 'image'; key: string; label: string };

export type Field =
  | (SubField & { hint?: string })
  | { type: 'rating'; key: string; label: string; hint?: string }
  | { type: 'goals25'; key: string; label: string; hint?: string }
  | { type: 'bingo'; key: string; label: string; hint?: string }
  | {
      type: 'group';
      key: string;
      label: string;
      hint?: string;
      fields: SubField[];
      /** Fixed, named entries (semesters, months)… */
      entries?: string[];
      /** …or a list the user can grow. */
      addLabel?: string;
      max?: number;
    };

export interface Section {
  id: string;
  number: number;
  phase: number;
  title: string;
  intro: string;
  fields: Field[];
}

export const PHASES = [
  { number: 1, roman: 'I', title: 'Reflection', subtitle: 'Self-reflection and preparation', intro: 'Before the vision, the truth. Clear the desk, empty the mind, and look honestly at where you stand.' },
  { number: 2, roman: 'II', title: 'The Vision', subtitle: 'Building the vision', intro: 'Now you become the editor. Give the year its cover, its word, its atmosphere and its voice.' },
  { number: 3, roman: 'III', title: 'Ambition', subtitle: 'Goals and prioritization', intro: 'Choose less, mean it more. Turn the dream into four seasons and a few quiet foundations.' },
  { number: 4, roman: 'IV', title: 'The Supplement', subtitle: 'Additional magazine pages', intro: 'The pleasures between the features: a syllabus, a game, a calendar, the money and the not-yet.' },
  { number: 5, roman: 'V', title: 'Living Pages', subtitle: 'To be written as the year unfolds', intro: 'Leave room. The best stories of the year are the ones you cannot plan.' },
  { number: 6, roman: 'VI', title: 'Aftercare', subtitle: 'Keeping the issue alive', intro: 'A magazine is only loved if it is opened again. Make returning easy, and forgiveness easier.' },
];

export const SEMESTERS = ['First Semester', 'Second Semester', 'Third Semester', 'Fourth Semester'];
export const SEMESTER_SPANS = ['January — March', 'April — June', 'July — September', 'October — December'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const long = (key: string, label: string, placeholder?: string, hint?: string): Field => ({ type: 'long', key, label, placeholder, hint });
const text = (key: string, label: string, placeholder?: string): Field => ({ type: 'text', key, label, placeholder });
const list = (key: string, label: string, placeholder?: string, max = 12): Field => ({ type: 'list', key, label, placeholder, max });
const woop: SubField[] = [
  { type: 'text', key: 'wish', label: 'Wish', placeholder: 'What do you want?' },
  { type: 'long', key: 'outcome', label: 'Outcome', placeholder: 'The best thing that happens if you get it' },
  { type: 'long', key: 'obstacle', label: 'Obstacle', placeholder: 'What inside you could get in the way?' },
  { type: 'long', key: 'plan', label: 'Plan', placeholder: 'If that happens, then I will…' },
];

export const SECTIONS: Section[] = [
  { id: 'reset', number: 1, phase: 1, title: 'The Massive Reset', intro: 'Begin where you are. No judgment, only an honest inventory.', fields: [
    long('now', 'Where life is right now', 'Lately, my days have been…'),
    long('working', 'What is working', 'The things I would keep exactly as they are'),
    long('not', 'What is not', 'The things that drain, stall or bore me'),
    long('change', 'What I want to change', 'By this time next year…'),
  ] },
  { id: 'brain-dump', number: 2, phase: 1, title: 'The Brain Dump', intro: 'Four open pages. Write quickly and do not tidy anything.', fields: [
    long('thoughts', 'Thoughts', 'Everything circling in my head'),
    long('ideas', 'Ideas', 'Sparks, half-plans, maybes'),
    long('worries', 'Worries', 'Put them down so you can stop carrying them'),
    long('aspirations', 'Aspirations', 'The things I quietly want'),
  ] },
  { id: 'stop-start', number: 3, phase: 1, title: 'Stop, Start, Continue', intro: 'Three short lists that will change more than one long one.', fields: [
    list('stop', 'What do I want to stop doing?', 'Scrolling in bed'),
    list('start', 'What do I want to start doing?', 'Walking before work'),
    list('continue', 'What do I want to continue doing?', 'Sunday dinners'),
  ] },
  { id: 'interests', number: 4, phase: 1, title: 'The Interest Map', intro: 'A portrait of your taste. Images you assign here become your moodboard.', fields: [
    list('inspirations', 'Inspirations', 'A person, film, city, era…'),
    list('interests', 'Interests', 'Ceramics, architecture, running…'),
    list('values', 'Values', 'Honesty, craft, freedom…'),
    list('joy', 'Things that bring joy', 'Fresh linen, long train rides…'),
    list('strengths', 'Strengths and personality', 'Curious, steady, warm…'),
    list('dreams', 'Dreams and aspirations', 'A studio of my own…'),
  ] },
  { id: 'three-selves', number: 5, phase: 1, title: 'Three Versions of Me', intro: 'Meet three people who share your name.', fields: [
    long('ideal', 'The ideal self', 'If everything went beautifully, I am someone who…'),
    long('probable', 'The probable self', 'If nothing changes, I will likely be…'),
    long('feared', 'The feared self', 'The version of me I do not want to meet'),
  ] },
  { id: 'anti-vision', number: 6, phase: 1, title: 'The Anti-Vision', intro: 'Sometimes the clearest map is of the places you refuse to go.', fields: [
    long('life', 'The life I absolutely do not want', 'A life where…'),
    list('never', 'Never again', 'Saying yes when I mean no', 8),
  ] },
  { id: 'woop', number: 7, phase: 1, title: 'WOOP Planning', intro: 'Wish, Outcome, Obstacle, Plan. For the goals that matter enough to rehearse.', fields: [
    { type: 'group', key: 'goals', label: 'Important goals', addLabel: 'Add another goal', max: 4, fields: woop },
  ] },

  { id: 'cover', number: 8, phase: 2, title: 'The Main Magazine Cover', intro: 'Every issue begins with a cover. This one is yours.', fields: [
    text('title', 'Magazine title', 'A single word works beautifully'),
    text('headline', 'Main headline', 'The Year I Chose Myself'),
    text('subtitle', 'Subtitle', 'On courage, slow mornings and new work'),
    text('theme', 'Personal theme for the year', 'Becoming'),
    { type: 'image', key: 'image', label: 'Cover image' },
  ] },
  { id: 'semester-covers', number: 9, phase: 2, title: 'Four Semester Covers', intro: 'Four seasons, four moods. Give each its own theme and picture.', fields: [
    { type: 'group', key: 'semesters', label: 'Your four planning periods', entries: SEMESTERS, fields: [
      { type: 'text', key: 'theme', label: 'Theme', placeholder: 'Foundations' },
      { type: 'text', key: 'line', label: 'Cover line', placeholder: 'Quiet work before the bloom' },
      { type: 'image', key: 'image', label: 'Cover image' },
    ] },
  ] },
  { id: 'letter', number: 10, phase: 2, title: 'Letter From the Editor', intro: 'Write to the person who will read this a year from now.', fields: [
    text('greeting', 'Greeting', 'Dear you,'),
    long('letter', 'Your letter', 'By the time you read this, I hope…'),
    text('signoff', 'Sign off', 'With love and patience'),
  ] },
  { id: 'word', number: 11, phase: 2, title: 'Word of the Year', intro: 'One word to return to when the plan goes sideways.', fields: [
    text('word', 'Your word', 'Devotion'),
    long('meaning', 'What it means to you'),
    long('daily', 'How you will express it daily'),
    text('question', 'A question to guide your decisions', 'Would the devoted version of me do this?'),
  ] },
  { id: 'feelings', number: 12, phase: 2, title: 'How I Want to Feel', intro: 'Name three feelings, then work backwards to the behaviors that invite them.', fields: [
    { type: 'group', key: 'feelings', label: 'Three feelings', entries: ['First feeling', 'Second feeling', 'Third feeling'], fields: [
      { type: 'text', key: 'feeling', label: 'I want to feel', placeholder: 'Calm' },
      { type: 'list', key: 'behaviours', label: 'Behaviors that create it', placeholder: 'Plan tomorrow tonight', max: 5 },
    ] },
    list('more', 'More of', 'Sunlight'),
    list('less', 'Less of', 'Hurry'),
  ] },
  { id: 'world', number: 13, phase: 2, title: 'World Building', intro: 'Design the set your year takes place on.', fields: [
    long('environment', 'Environment', 'Where am I? What is outside the window?'),
    long('lifestyle', 'Lifestyle', 'The rhythm of an ordinary week'),
    long('spaces', 'Spaces', 'My home, my desk, my favorite corner'),
    long('experiences', 'Experiences', 'Things I want to have lived'),
    long('atmosphere', 'Atmosphere', 'Light, sound, scent, texture'),
  ] },
  { id: 'day', number: 14, phase: 2, title: 'A Day in My Life', intro: 'Write your ideal day in the present tense, as if it is already happening.', fields: [
    { type: 'group', key: 'moments', label: 'The day, moment by moment', addLabel: 'Add a moment', max: 8, fields: [
      { type: 'text', key: 'time', label: 'Time', placeholder: '6:30' },
      { type: 'long', key: 'moment', label: 'What is happening', placeholder: 'I wake without an alarm and open the window…' },
    ] },
  ] },
  { id: 'identity', number: 15, phase: 2, title: 'Identity Statements', intro: 'Goals are what you get. Identity is who you practise being.', fields: [
    { type: 'group', key: 'statements', label: 'Your statements', addLabel: 'Add a statement', max: 4, fields: [
      { type: 'text', key: 'identity', label: 'I’m becoming the kind of person who…', placeholder: 'keeps promises to myself' },
      { type: 'text', key: 'system', label: 'System that supports it', placeholder: 'A Sunday planning hour' },
      { type: 'text', key: 'routine', label: 'Routine', placeholder: 'Evening shutdown' },
      { type: 'text', key: 'habit', label: 'Smallest habit', placeholder: 'Write one line in my journal' },
    ] },
  ] },

  { id: 'balance', number: 16, phase: 3, title: 'The Balance Check', intro: 'Score each area as it is today, not as you wish it were.', fields: [
    ...['Body', 'Mind', 'Money', 'Work', 'Life'].flatMap((a): Field[] => [
      { type: 'rating', key: a.toLowerCase(), label: a },
      text(`${a.toLowerCase()}Note`, `A note on ${a.toLowerCase()}`, 'What would raise this by one point?'),
    ]),
  ] },
  { id: 'goals', number: 17, phase: 3, title: 'The 25-to-5 Exercise', intro: 'List everything. Then choose only five. The rest wait, without guilt.', fields: [
    { type: 'goals25', key: 'goals', label: 'Twenty-five goals', hint: 'Fill as many as you can, then mark your five with the star.' },
  ] },
  { id: 'semester-plans', number: 18, phase: 3, title: 'Four Semester Plans', intro: 'Plan the first season in detail. Sketch the others lightly; they will change.', fields: [
    { type: 'group', key: 'semesters', label: 'Your year in four', entries: SEMESTERS, fields: [
      { type: 'list', key: 'major', label: 'Major goals', placeholder: 'Launch the portfolio', max: 4 },
      { type: 'list', key: 'minor', label: 'Minor goals', placeholder: 'Try a life-drawing class', max: 6 },
      ...woop,
    ] },
  ] },
  { id: 'foundations', number: 19, phase: 3, title: 'The Boring Foundations', intro: 'Unglamorous, repeatable, decisive. These hold everything else up.', fields: [
    list('habits', 'Foundational habits', 'In bed by 10:30', 10),
    list('routines', 'Routines', 'Sunday reset', 8),
    { type: 'group', key: 'stacks', label: 'Habit stacking', addLabel: 'Add a stack', max: 6, fields: [
      { type: 'text', key: 'after', label: 'After I…', placeholder: 'pour my coffee' },
      { type: 'text', key: 'will', label: 'I will…', placeholder: 'write my top three' },
    ] },
  ] },

  { id: 'syllabus', number: 20, phase: 4, title: 'The Syllabus', intro: 'A curriculum designed by you, for you.', fields: [
    { type: 'group', key: 'semesters', label: 'By semester', entries: SEMESTERS, fields: [
      { type: 'list', key: 'books', label: 'Books', max: 6 },
      { type: 'list', key: 'films', label: 'Documentaries', max: 6 },
      { type: 'list', key: 'courses', label: 'Courses', max: 4 },
      { type: 'list', key: 'skills', label: 'Skills to learn', max: 4 },
    ] },
  ] },
  { id: 'bingo', number: 21, phase: 4, title: 'The 5×5 Bingo Card', intro: 'Twenty-five small adventures. Keep them short enough to fit a square.', fields: [
    { type: 'bingo', key: 'cells', label: 'Your card' },
  ] },
  { id: 'months', number: 22, phase: 4, title: 'Monthly Photo Tracker', intro: 'One theme and one picture for every month.', fields: [
    { type: 'group', key: 'months', label: 'Twelve months', entries: MONTHS, fields: [
      { type: 'text', key: 'theme', label: 'Theme', placeholder: 'Stillness' },
      { type: 'image', key: 'image', label: 'Photo' },
    ] },
  ] },
  { id: 'money', number: 23, phase: 4, title: 'Money Pages', intro: 'Money with intention: what it is for, and how you will treat it.', fields: [
    list('goals', 'Financial goals', 'Three months of expenses saved', 8),
    list('spending', 'Spending intentions', 'Spend on experiences over things', 8),
    list('savings', 'Savings goals', 'Trip to Kyoto — 3,000', 8),
    list('habits', 'Money habits', 'Friday money date', 8),
  ] },
  { id: 'waitlist', number: 24, phase: 4, title: 'The Waitlist', intro: 'Good ideas that are not for now. Goals you did not star in the 25-to-5 appear here too.', fields: [
    list('items', 'Waiting, not forgotten', 'Learn to sail', 30),
  ] },

  { id: 'unexpected', number: 25, phase: 5, title: 'The Unexpected', intro: 'For surprises, openings and detours. Fill it now or leave it blank to write in later.', fields: [
    { type: 'group', key: 'entries', label: 'Entries', addLabel: 'Add an entry', max: 8, fields: [
      { type: 'text', key: 'when', label: 'When', placeholder: 'March' },
      { type: 'long', key: 'what', label: 'What happened' },
    ] },
  ] },
  { id: 'thanks', number: 26, phase: 5, title: 'Thank You Notes', intro: 'Gratitude, addressed to someone or something in particular.', fields: [
    { type: 'group', key: 'notes', label: 'Notes', addLabel: 'Add a note', max: 8, fields: [
      { type: 'text', key: 'to', label: 'Dear…', placeholder: 'the friend who called' },
      { type: 'long', key: 'note', label: 'Thank you for…' },
    ] },
  ] },
  { id: 'exam', number: 27, phase: 5, title: 'Exam Week Reflection', intro: 'Pause at the end of a season and mark your own paper, kindly.', fields: [
    long('happened', 'What happened?'),
    long('made', 'What did I make?'),
    long('learned', 'What did I learn?'),
    long('next', 'What comes next?'),
  ] },
  { id: 'portfolio', number: 28, phase: 5, title: 'The Portfolio', intro: 'Evidence. Collect proof that you are moving.', fields: [
    { type: 'group', key: 'works', label: 'Works and wins', addLabel: 'Add a piece', max: 12, fields: [
      { type: 'text', key: 'title', label: 'Title', placeholder: 'First finished canvas' },
      { type: 'text', key: 'note', label: 'Note', placeholder: 'Why it matters' },
      { type: 'image', key: 'image', label: 'Image' },
    ] },
  ] },

  { id: 'ritual', number: 29, phase: 6, title: 'Opening Ritual and Weekly Review', intro: 'How you will open this magazine, and how you will keep it honest.', fields: [
    list('ritual', 'My opening ritual', 'Light a candle', 8),
    text('when', 'Weekly review happens on', 'Sunday at five, with tea'),
    list('review', 'Weekly review questions', 'What gave me energy?', 8),
  ] },
  { id: 'never-twice', number: 30, phase: 6, title: 'Never Miss Twice', intro: 'Missing once is human. The only rule is to come back.', fields: [
    text('promise', 'My promise when I slip', 'I return gently, and I return the next day'),
    list('signs', 'Signs I am drifting', 'Skipping breakfast', 6),
    list('steps', 'How I get back on track', 'Do the two-minute version', 6),
  ] },
];

export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id);

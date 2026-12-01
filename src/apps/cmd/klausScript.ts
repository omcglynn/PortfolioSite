import { profile } from '../../content/profile';
import { projects, type Project } from '../../content/projects';
import { launch, openFile } from '../../lib/launch';

/**
 * Everything `klaus` can say. It's a scripted parody, not a model: keyword intents, canned
 * answers built from profile.ts / projects.ts (never restated here), and a window to open.
 */
export interface ToolCall {
  tool: string;
  arg: string;
  result: string;
}
export interface Reply {
  tools: ToolCall[];
  answer: string[];
  /** Runs after the answer prints, usually opening a real window. */
  action?: () => void;
}

export const SPINNER_GLYPHS = ['·', '✢', '✳', '✶', '✻', '✽', '✻', '✶', '✳', '✢'];
export const SPINNER_VERBS = [
  'Clawing',
  'Scuttling',
  'Pinching',
  'Sidestepping',
  'Molting',
  'Bubbling',
  'Burrowing',
  'Snapping',
  'Tide-pooling',
  'Shell-shocking',
  'Crustaceaning',
  'Beachcombing',
];

/** Owen's blocky crab, drawn in half-block characters so each pixel is square. */
export const CRAB = [
  '  ██ ██              ██ ██',
  ' ███ ███            ███ ███',
  ' ▀█████▀            ▀█████▀',
  '   ███   ▄▄▄▄▄▄▄▄▄▄   ███',
  '   ███▄▄██▀▀████▀▀██▄▄███',
  '    ▀▀▀▀██▄▄████▄▄██▀▀▀▀',
  '       ▄█▀█▀█▀▀█▀█▀█▄',
  '      ▀▀  ▀ ▀  ▀ ▀  ▀▀',
];

export const SLASH_COMMANDS: [string, string][] = [
  ['/help', 'Show what I can do'],
  ['/clear', 'Clear the conversation'],
  ['/cost', 'Show the bill for this session'],
  ['/model', 'Show which crab is answering'],
  ['/exit', 'Go back to the command prompt'],
];

export const TOPICS = [
  'projects (or a project by name: ' + projects.map((p) => p.name).join(', ') + ')',
  'resume',
  'skills',
  'experience',
  'education',
  'contact',
  'about Owen',
  'why hire him',
];

const slug = (p: Project) => p.id;
const read = (path: string, lines: number): ToolCall => ({ tool: 'Read', arg: path, result: `Read ${lines} lines` });
const run = (cmd: string, result = 'Window opened'): ToolCall => ({ tool: 'Bash', arg: cmd, result });

function projectReply(p: Project): Reply {
  const answer = [
    `${p.title}.`,
    '',
    p.summary,
    '',
    'Highlights:',
    ...p.features.slice(0, 3).map((f) => `  - ${f}`),
    '',
    `Stack: ${p.stack.join(', ')}.`,
  ];
  if (p.code) answer.push(`Code: ${p.code}`);
  else if (p.codeNote) answer.push(`Code: ${p.codeNote.toLowerCase()}.`);
  answer.push('', `I've opened the ${p.name} window for you.`);
  return {
    tools: [read(`projects/${slug(p)}.md`, 20 + p.features.length * 3), run(`start ${slug(p)}`)],
    answer,
    action: () => launch('project', { project: p.id }),
  };
}

interface Intent {
  keys: string[];
  reply: () => Reply;
}

const INTENTS: Intent[] = [
  {
    keys: ['project', 'projects', 'portfolio', 'built', 'build', 'work', 'made', 'apps', 'code'],
    reply: () => ({
      tools: [{ tool: 'Glob', arg: 'projects/*.md', result: `Found ${projects.length} files` }],
      answer: [
        `Owen has ${projects.length} projects on this machine:`,
        '',
        ...projects.map((p) => `  - ${p.name}: ${p.summary.split('. ')[0].replace(/\.$/, '')}.`),
        '',
        'Ask me about any of them by name and I will open it.',
      ],
    }),
  },
  {
    keys: ['resume', 'cv', 'résumé', 'pdf'],
    reply: () => ({
      tools: [read('documents/resume.pdf', 1), run('start resume')],
      answer: ["Here's Owen's resume. It's open in DocViewer now, with a download button in the toolbar."],
      action: () => openFile(profile.resume, 'resume.pdf'),
    }),
  },
  {
    keys: ['skill', 'skills', 'language', 'languages', 'stack', 'tech', 'tools', 'know', 'python', 'java', 'react'],
    reply: () => ({
      tools: [{ tool: 'Grep', arg: '"skills" profile.ts', result: `Found ${Object.keys(profile.skills).length} groups` }],
      answer: Object.entries(profile.skills).flatMap(([group, items]) => [`${group}:`, `  ${items.join(', ')}`]),
    }),
  },
  {
    keys: ['experience', 'job', 'jobs', 'intern', 'internship', 'internships', 'employment', 'worked', 'career', 'honeywell', 'helzberg'],
    reply: () => ({
      tools: [read('about/experience.md', 12 * profile.experience.length)],
      answer: profile.experience.flatMap((e) => [`${e.company} (${e.dates})`, `  ${e.summary}`, '']).slice(0, -1),
    }),
  },
  {
    keys: ['education', 'school', 'college', 'university', 'umass', 'degree', 'gpa', 'major', 'study', 'student', 'graduate'],
    reply: () => ({
      tools: [read('about/education.md', 6)],
      answer: [profile.education],
    }),
  },
  {
    keys: ['contact', 'email', 'reach', 'message', 'linkedin', 'touch', 'talk'],
    reply: () => ({
      tools: [run('start contact')],
      answer: [
        `You can reach Owen at ${profile.email}, or on LinkedIn: ${profile.links.linkedin}`,
        '',
        "I've opened the contact form too.",
      ],
      action: () => launch('contact'),
    }),
  },
  {
    keys: ['github', 'repo', 'repos', 'repositories', 'source'],
    reply: () => ({
      tools: [{ tool: 'WebFetch', arg: profile.links.github.replace('https://', ''), result: 'Received 200 OK' }],
      answer: [`Owen's code lives at ${profile.links.github}`],
    }),
  },
  {
    keys: ['hire', 'hiring', 'why', 'recruiter', 'candidate', 'role', 'position', 'fit'],
    reply: () => ({
      tools: [read('about/experience.md', 24), read(`projects/${projects[0].id}.md`, 31)],
      answer: [
        'Short version:',
        '',
        `  - ${profile.education}`,
        ...profile.experience.map((e) => `  - ${e.company}: ${e.summary.split('. ')[0].replace(/\.$/, '')}.`),
        `  - Ships real projects: ${projects.map((p) => p.name).join(', ')}.`,
        '',
        "I'd say talk to him. I've opened the contact form.",
      ],
      action: () => launch('contact'),
    }),
  },
  {
    keys: ['about', 'who', 'owen', 'yourself', 'bio', 'hobbies', 'hobby', 'fun', 'free'],
    reply: () => ({
      tools: [run('start about')],
      answer: [profile.intro, '', 'The About window is open with the rest.'],
      action: () => launch('about'),
    }),
  },
  {
    keys: ['hi', 'hello', 'hey', 'yo', 'sup', 'howdy', 'greetings'],
    reply: () => ({
      tools: [],
      answer: [`Hey! I'm Klaus, a crab who knows a suspicious amount about ${profile.name}.`, 'Ask me about ' + TOPICS.slice(0, 4).join(', ') + '.'],
    }),
  },
  {
    keys: ['help', 'commands', 'topics', 'options'],
    reply: () => helpReply(),
  },
  {
    keys: ['sudo', 'rm', 'delete', 'hack', 'password', 'ignore', 'jailbreak'],
    reply: () => ({
      tools: [{ tool: 'Bash', arg: 'sudo !!', result: "Error: 'sudo' is not recognized. This is Windows XP." }],
      answer: ['Nice try. I only have permission to talk about Owen and open windows.'],
    }),
  },
  {
    keys: ['crab', 'klaus', 'clause', 'you', 'claws', 'real', 'ai', 'model'],
    reply: () => ({
      tools: [],
      answer: [
        "I'm a scripted crab, not a real AI: no API, no backend, just canned answers and a lot of sideways walking.",
        'Ask me about ' + TOPICS.slice(0, 4).join(', ') + '.',
      ],
    }),
  },
];

export function helpReply(): Reply {
  return {
    tools: [],
    answer: [
      'I can tell you about:',
      ...TOPICS.map((t) => `  - ${t}`),
      '',
      'Slash commands:',
      ...SLASH_COMMANDS.map(([c, d]) => `  ${c.padEnd(8)} ${d}`),
    ],
  };
}

const words = (text: string) => text.toLowerCase().match(/[a-zé+#]+/g) ?? [];

/** Pick the best canned reply for whatever the visitor typed. */
export function replyFor(text: string): Reply {
  const lower = text.toLowerCase();
  const project = projects.find(
    (p) => lower.includes(p.id) || lower.includes(p.name.toLowerCase()) || p.name.toLowerCase().split(' ').some((w) => w.length > 4 && lower.includes(w)),
  );
  if (project) return projectReply(project);

  if (/what (can|do) you (do|know)|how does this work/.test(lower)) return helpReply();
  const ws = words(text);
  let best: Intent | undefined;
  let score = 0;
  for (const intent of INTENTS) {
    const s = ws.filter((w) => intent.keys.includes(w)).length;
    if (s > score) {
      best = intent;
      score = s;
    }
  }
  if (best) return best.reply();
  return {
    tools: [],
    answer: [
      "That's outside what I can do here. I'm a small scripted crab that only knows about Owen.",
      'Try asking about ' + TOPICS.join(', ') + '.',
    ],
  };
}

export interface Job {
  company: string;
  role: string;
  team?: string;
  dates: string;
  /** "Full-time offer extended" and friends, shown as a green badge. */
  outcome?: string;
  /** One-line version for timelines and the 2004 homepage. */
  summary: string;
  bullets: string[];
}

export interface Stat {
  value: string;
  label: string;
}

export const profile = {
  name: 'Owen McGlynn',
  shortName: 'Owen',
  photo: '/assets/images/profilePic.png',
  email: 'oemcgl@gmail.com',
  links: {
    github: 'https://github.com/omcglynn',
    linkedin: 'https://linkedin.com/in/owenmcgl',
    spotify: 'https://open.spotify.com/user/owenemcg',
  },
  resume: '/assets/documents/resume.pdf',
  headline: 'Software engineer. CS + Math at UMass Amherst, Class of 2027.',
  tagline: 'I build tools that turn hours of manual work into minutes.',
  intro:
    "Hi there, and thanks for stopping by! I'm Owen, a Computer Science (AI concentration) and Mathematics double major at UMass Amherst with a minor in Japanese, graduating May 2027. I like backend systems, data pipelines and AI tooling: the kind of software that quietly saves a team hours every day. This past summer I was a software engineering intern at Fidelity Investments, where I was extended a full-time offer. Away from the keyboard I'm a climbing instructor and route setter, and I enjoy bouldering, hiking, skateboarding, baking pastries and working on cars.",
  stats: [
    { value: '3.99', label: 'GPA, Phi Beta Kappa' },
    { value: '1st', label: 'of 6 teams at a Tokyo hackathon' },
    { value: '3 for 3', label: 'internships ending in offers' },
    { value: '119', label: 'discrepancies caught on day one' },
  ] as Stat[],
  education:
    'B.S. Computer Science (AI Concentration) and B.S. Mathematics with a Minor in Japanese at the University of Massachusetts Amherst, graduating May 2027 (3.99 GPA).',
  school: {
    name: 'University of Massachusetts Amherst',
    degree: 'B.S. Computer Science (AI Concentration) and B.S. Mathematics, Minor in Japanese',
    graduation: 'May 2027',
    gpa: '3.99',
    coursework: ['Advanced Algorithms', 'Computer Systems', 'Software Engineering', 'Machine Learning'],
    honors: ['Phi Beta Kappa', "Dean's List (every semester)", "Chancellor's Award"],
  },
  experience: [
    {
      company: 'Fidelity Investments',
      role: 'Software Engineering Intern',
      team: 'Trade Management Engineering',
      dates: 'May 2026 - Aug 2026',
      outcome: 'Full-time offer extended',
      summary:
        'Built a serverless Java reconciliation pipeline on AWS that caught 119 trading-permission discrepancies on its first run.',
      bullets: [
        'Designed and built a serverless reconciliation pipeline in Java (AWS Lambda, S3, EventBridge, Terraform, Jenkins) that checks mainframe records field by field against roughly 10K OracleDB trading-permission rules; caught 119 discrepancies on its first run.',
        'Wrote an EBCDIC parsing library that decodes fixed-position binary mainframe records into Java objects, later adopted by a mainframe engineering director.',
        'Cut client-facing incident resolution from 3-4 hours to minutes with field-level discrepancy reports and ready-to-run remediation SQL.',
        'Launched an audit platform for about 250 users across 5 departments (CockroachDB, 60+ tracked fields) that replaced 12 daily email reports.',
      ],
    },
    {
      company: 'Honeywell FM&T',
      role: 'Software Development Intern',
      team: 'Internal Tools, Kansas City National Security Campus',
      dates: 'May 2025 - Aug 2025',
      outcome: 'Return offer extended',
      summary: 'Automated 60+ Tomcat deployments and mapped 1,900+ unreachable programs with a BFS linkage tool.',
      bullets: [
        'Automated deployment and upgrades of 60+ Tomcat instances on 15 Linux servers, cutting labor about 80%.',
        "Built a program-linkage mapper in Python and Tcl/Tk that runs BFS from scheduled jobs, exporting each program's dependencies and flagging 1,900+ unreachable programs.",
        'Shipped 4 internal tools weeks early in 4 unfamiliar languages (Bash, JSP, Tcl, MQL).',
      ],
    },
    {
      company: 'Helzberg Diamonds',
      role: 'IT Intern',
      team: 'Proprietary Systems',
      dates: 'May 2024 - Aug 2024',
      outcome: 'Return offer extended',
      summary: 'Pitched and built a CCPA privacy request portal that cut about 2 days from every request.',
      bullets: [
        'Identified a CCPA compliance gap, then pitched and built a privacy request portal (Python, pandas, Streamlit, Snowflake) with 4 teams, cutting about 2 days from each request.',
      ],
    },
  ] as Job[],
  certifications: [
    { name: 'CompTIA Security+', file: '/assets/documents/secCert.pdf' },
    { name: 'CompTIA A+', file: '/assets/documents/aCert.pdf' },
  ],
  leadership: 'Computer Science Peer Mentor, Climbing Instructor and Route Setter at UMass Amherst.',
  hobbies: ['Bouldering and route setting', 'Hiking', 'Skateboarding', 'Baking pastries', 'Working on cars', 'Learning Japanese'],
  skills: {
    Languages: ['Java', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'Bash', 'C', 'HTML/CSS'],
    Frameworks: ['Spring Boot', 'React', 'Next.js', 'Node.js', 'Express', 'Flask', 'PyTorch', 'pandas'],
    'Cloud and Data': ['AWS (Lambda, S3, EventBridge, IAM)', 'Terraform', 'Jenkins', 'Docker', 'Git', 'Linux', 'Oracle', 'PostgreSQL'],
    'AI Tools': ['Claude Code', 'Cursor', 'GitHub Copilot', 'OpenAI / Gemini / Claude APIs'],
    'Spoken Languages': ['English', 'Japanese'],
  } as Record<string, string[]>,
};

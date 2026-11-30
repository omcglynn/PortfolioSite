export interface Project {
  id: string;
  name: string;
  title: string;
  /** Shown as "Type of project" in the Properties dialog. */
  type: string;
  icon: string;
  summary: string;
  story?: { text: string; link?: { label: string; href: string } };
  features: string[];
  stack: string[];
  screenshots: string[];
  code?: string;
  codeNote?: string;
  /** One punchy line shown as the headline of the project window. */
  tagline: string;
  /** Short results-focused bullets, shown under the headline. */
  highlights: string[];
  /** Live site or demo. */
  live?: string;
  role?: string;
  year?: string;
  /** Explorer "group" on the desktop/start menu: real work vs class and hackathon projects. */
  kind?: 'featured' | 'project' | 'paper';
}

const shots = (dir: string, files: string[]) => files.map((f) => `/assets/images/projects/${dir}/${f}`);

export const projects: Project[] = [
  {
    id: 'storytolds',
    name: 'Storytolds',
    title: 'Storytolds - Production Collective Website',
    type: 'Website (client work)',
    icon: '/assets/images/icons/storytolds-ico.png',
    tagline: 'A cinematic home for a directors\' collective in LA, Tokyo and NYC',
    summary:
      'The website for Storytolds, a directors\' collective working out of LA, Tokyo and New York. I built the whole site, partnering with a designer. Visitors browse directors, their work and the team, with a full-screen hero video and GIF previews that play when you hover over a piece. Content is managed in Sanity so the collective can publish new work without touching code.',
    highlights: [
      'Built the whole site end to end, partnering with a designer',
      'Next.js 16 front end backed by Sanity CMS, deployed on Vercel',
      'Hover-to-play GIF previews and a background hero video',
      'Directors, work and staff pages, plus a mobile layout built from Figma designs',
    ],
    features: [
      'Directors, work and staff pages driven by Sanity CMS',
      'Hover-to-play GIF previews on every piece of work',
      'Full-screen background hero video',
      'Mobile layout built from Figma designs',
      'Continuous deploys on Vercel',
    ],
    stack: ['Next.js 16', 'React', 'TypeScript', 'Sanity CMS', 'Vercel', 'Figma'],
    screenshots: shots('storytolds', ['hero-reel.webp', 'directors-hover.webp', 'work.webp']),
    live: 'https://storytolds.co',
    codeNote: 'Client project, source is private',
    year: '2026',
    role: 'Sole developer, with a designer',
    kind: 'featured',
  },
  {
    id: 'ontrack',
    name: 'OnTrack',
    title: 'OnTrack - AI Degree Planner',
    type: 'Web Application (hackathon winner)',
    icon: '/assets/images/icons/ontrack-ico.png',
    tagline: '1st place: an AI that plans your whole degree in one click',
    summary:
      'OnTrack generates a full 4-year course plan for a university student, then lets them build weekly schedules and get course advice tied to their career goals. Built in 24 hours as the sole engineer on a 4-person team, it took 1st of 6 teams at the Alliz Hackathon in Tokyo.',
    highlights: [
      'Won 1st of 6 teams at the 24-hour Alliz Hackathon in Tokyo, as the sole engineer',
      'LLM planner constrained to a JSON schema, with every plan validated against prerequisites, credit caps and time conflicts',
    ],
    features: [
      'AI-generated 4-year degree roadmap',
      'Weekly schedule builder',
      'Every generated plan checked against prerequisites, credit caps and time conflicts',
      'AI career advisor for course recommendations',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Gemini API'],
    screenshots: shots('ontrack', ['signin.webp']),
    code: 'https://github.com/omcglynn/OnTrack',
    year: '2025',
    role: 'Sole engineer, team of 4',
    kind: 'featured',
  },
  {
    id: 'chatgraph',
    name: 'ChatGraph',
    title: 'ChatGraph - Branching AI Chat',
    type: 'Web Application',
    icon: '/assets/images/icons/chatgraph-ico.png',
    tagline: 'Fork any AI conversation into a tree of tangents',
    summary:
      'Long AI chats get muddled as the context window fills up. ChatGraph lets you branch any conversation into a new thread, so you can chase a tangent without derailing the original. Each branch starts from an LLM summary of its whole parent chain rather than the full history.',
    highlights: [
      'Context inheritance: each branch starts from a summary of its parent chain',
      'REST API with token auth and Postgres row-level security',
      'Top contributor on a 5-person team',
    ],
    features: [
      'Branch any message into a new conversation',
      'Branches inherit a summarized context from their parents',
      'Visual tree of every conversation',
      'Supabase auth with row-level security on every table',
    ],
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL (Supabase)', 'OpenAI API'],
    screenshots: shots('chatgraph', ['logo-banner.webp']),
    code: 'https://github.com/omcglynn/ChatGraph',
    year: '2025',
    role: 'Top contributor, team of 5',
    kind: 'featured',
  },
  {
    id: 'betabreak',
    name: 'BetaBreak',
    title: 'BetaBreak - Climbing Route Optimizer',
    type: 'Web Application (research project)',
    icon: '/assets/images/icons/betabreak-ico.png',
    tagline: 'Personalized climbing routes, planned by AI',
    highlights: [
      'Trained an RF-DETR object detector on 450 hand-labeled wall photos (about 95% precision)',
      'Plans each move with A* search over a biomechanical reach model of the climber',
    ],
    year: '2025',
    role: 'Research and development',
    kind: 'project',
    summary:
      'An advanced climbing route optimization web application that uses A* pathfinding algorithms and biomechanical models to deliver real-time, personalized climbing recommendations.',
    story: {
      text: 'This project began as a research paper for my Writing in Mathematics course. We were tasked with finding a problem in the real world that interested us and finding some way to apply our knowledge of mathematics to it.',
      link: { label: 'Read the full paper', href: '/assets/documents/betabreak.pdf' },
    },
    features: [
      'Advanced A* pathfinding algorithm with biomechanical modeling',
      'Real-time personalized climbing recommendations',
      'Interactive JavaScript frontend with computer vision backend',
      '~95% hold-placement accuracy using computer vision',
      'Full-stack web application architecture',
    ],
    stack: ['Python', 'Flask', 'JavaScript', 'RF-DETR', 'A* search'],
    screenshots: shots('betabreak', ['home.png', 'editHold.png', 'generateBeta.png', 'viewMoves.png']),
    codeNote: 'Still in progress, keeping code private',
  },
  {
    id: 'storme',
    name: 'StorMe',
    title: 'StorMe - Student Storage Platform',
    type: 'Web Application',
    icon: '/assets/images/icons/storme-ico.png',
    tagline: 'Airbnb for dorm-room boxes over summer break',
    highlights: ['Search storage spaces near campus by location', 'Containerized Node + PostgreSQL backend with authenticated API'],
    year: '2024',
    role: 'Team project',
    kind: 'project',
    summary:
      'A comprehensive web platform that enables students to rent local storage spaces during academic breaks. Built with modern full-stack technologies for scalability and security.',
    features: [
      'Web platform for students to find and rent storage spaces',
      'Secure backend API with robust authentication',
      'Advanced search functionality with location filtering',
      'Personalized user experiences and recommendations',
      'Docker containerization for easy deployment',
    ],
    stack: ['Node.js', 'React', 'Docker', 'PostgreSQL', 'TypeScript'],
    screenshots: shots('storme', ['homepage.png', 'listing.png', 'rentalList.png']),
    code: 'https://github.com/omcglynn/storme',
  },
  {
    id: 'neuralnet',
    name: 'Neural Text Gen',
    title: 'Neural Text Generation with Character-Level RNN',
    type: 'Machine Learning Model',
    icon: '/assets/images/icons/ai-ico.png',
    tagline: 'Teaching a tiny RNN to write like classic novels',
    highlights: ['Character-level RNN with manual hidden-state propagation', 'Temperature sampling for more or less adventurous text'],
    year: '2025',
    kind: 'project',
    summary:
      'A deep learning project implementing a character-level Recurrent Neural Network for creative text generation, featuring manual hidden state propagation and advanced sampling techniques.',
    features: [
      'Character-level RNN with manual hidden state propagation',
      'Custom embedding layers for character representation',
      'Sliding-window dataset pipeline for efficient training',
      'Temperature-based sampling for creative text generation',
      'Hyperparameter tuning for coherent English generation from literary texts',
    ],
    stack: ['PyTorch', 'NumPy', 'NLP', 'TensorFlow', 'Matplotlib', 'Python'],
    screenshots: shots('neuralnet', ['neuralcomplete.png', 'neuralcomplete2.png']),
    code: 'https://github.com/omcglynn/Neural-Net-Auto-Complete',
  },
  {
    id: 'cyberpaper',
    name: 'Cyber Research',
    title: 'Quantum Cryptography Research Paper',
    type: 'Research Paper (PDF)',
    icon: '/assets/images/icons/cyberpaper.png',
    tagline: 'What happens to encryption on Q-day?',
    highlights: ["How Shor's algorithm threatens RSA", "A roadmap to NIST's post-quantum standards"],
    kind: 'paper',
    summary:
      'Quantum Computing and its Effect on Cryptography examines how emerging quantum technologies threaten current encryption systems.',
    story: {
      text: "The paper explains key quantum concepts like qubits and superposition, and how algorithms like Shor's could break widely used methods such as RSA. It also highlights the urgent need for post-quantum cryptography, reviewing NIST's newly approved standards designed to resist quantum attacks, and concludes with a roadmap for transitioning to quantum-safe encryption before the anticipated arrival of “Q-day.”",
      link: { label: 'Open the paper', href: '/assets/documents/cyberResearchPaper.pdf' },
    },
    features: [],
    stack: ['Cryptography', 'Quantum Computing', 'Post-Quantum Standards'],
    screenshots: shots('cyberpaper', ['kyber.png']),
  },
];

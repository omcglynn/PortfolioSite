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
}

const shots = (dir: string, files: string[]) => files.map((f) => `/assets/images/projects/${dir}/${f}`);

export const projects: Project[] = [
  {
    id: 'betabreak',
    name: 'BetaBreak',
    title: 'BetaBreak - Climbing Route Optimizer',
    type: 'Web Application (research project)',
    icon: '/assets/images/icons/betabreak-ico.png',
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
    stack: ['Flask', 'Python', 'JavaScript', 'CSS3', 'Computer Vision', 'A* Algorithm'],
    screenshots: shots('betabreak', ['home.png', 'editHold.png', 'generateBeta.png', 'viewMoves.png']),
    codeNote: 'Still in progress, keeping code private',
  },
  {
    id: 'storme',
    name: 'StorMe',
    title: 'StorMe - Student Storage Platform',
    type: 'Web Application',
    icon: '/assets/images/icons/storme-ico.png',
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

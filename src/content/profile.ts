export const profile = {
  name: 'Owen McGlynn',
  shortName: 'Owen',
  photo: '/assets/images/profilePic.png',
  email: 'oemcgl@gmail.com',
  links: {
    github: 'https://github.com/omcglynn',
    linkedin: 'https://linkedin.com/in/owen-mcglynn-1063ba257',
    spotify: 'https://open.spotify.com/user/owenemcg',
  },
  resume: '/assets/documents/resume.pdf',
  intro:
    "Hi there, and thanks for stopping by! My name is Owen and I'm a Computer Science and Mathematics dual major at UMass Amherst (graduating May 2027) with a passion for building innovative solutions. I specialize in full-stack development, data analysis, and AI/ML applications. In my free time, I enjoy bouldering, hiking, skateboarding, baking pastries, and working on cars.",
  education:
    'Currently pursuing degrees in Computer Science and Mathematics and a Minor in Japanese at the University of Massachusetts Amherst (4.0 Major GPA, 3.99 Overall).',
  experience: [
    {
      company: 'Honeywell FM&T',
      dates: '05/2025 - 08/2025',
      note: 'DoE Q-Level Clearance in progress',
      summary:
        'As an IT Intern II with the development team, I designed automated tools that identified over 1,900 deprecated program items and automated upgrade deployment for 40+ application servers, saving hours of manual work each month. I also led the recovery of a damaged server cluster, restoring operations in under a day, and presented integration strategies that were adopted by senior engineers.',
    },
    {
      company: 'Helzberg Diamonds',
      dates: '05/2024 - 08/2024',
      summary:
        'Built a full-stack web app to automate CCPA compliance, decreasing processing time by 90%. Also developed backend automation with Snowflake and Jupyter, helping the company achieve near-total compliance and better manage customer data.',
    },
  ],
  certifications: [
    { name: 'CompTIA Security+', file: '/assets/documents/secCert.pdf' },
    { name: 'CompTIA A+', file: '/assets/documents/aCert.pdf' },
  ],
  leadership:
    'Active in Cybersecurity Club, AI Club, and Rock Climbing Club (Setter/Organizer). Former Chef and Shift Lead managing teams of 5-8 staff.',
  skills: {
    'Spoken Languages': ['English', 'Japanese'],
    'Programming Languages': ['Java', 'Python', 'C', 'SQL', 'JavaScript/TypeScript', 'Tcl/Tk', 'MQL', 'Bash'],
    'Tools & Platforms': ['Snowflake', 'PostgreSQL', 'Git', 'Docker', 'Linux', 'VIM', 'Unix', 'Jupyter Notebooks'],
    'Libraries & Frameworks': ['React', 'Node.js', 'Pandas', 'Streamlit', 'PyTorch', 'TensorFlow', 'NumPy', 'NLP'],
  } as Record<string, string[]>,
};

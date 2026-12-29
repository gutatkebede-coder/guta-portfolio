export type PortfolioProject = {
  title: string;
  category: string;
  status: 'Exploration' | 'Team experience' | 'Learning' | 'Planned' | 'Completed' | 'Ongoing';
  description: string;
  contribution: string;
  technologies: string[];
  repositoryUrl?: string;
  liveDemoUrl?: string;
  featured: boolean;
};
export const projects: PortfolioProject[] = [
  {
    title: 'Gada-Ethio Mathematics Olympiad',
    category: 'Mathematics education',
    status: 'Ongoing',
    description: 'A national mathematics competition initiative spanning two editions, reaching 4,500+ students from 200 schools.',
    contribution: 'Co-founder and president; authored Olympiad-style questions, scoring rubrics, and training materials.',
    technologies: ['Problem design', 'Competition leadership', 'Mathematics'],
    featured: true,
  },
  {
    title: 'Independent STEM Research',
    category: 'Scientific research',
    status: 'Ongoing',
    description: 'Independent explorations in renewable energy, physics, chemistry, mathematical modeling, and simulation.',
    contribution: 'Developed research papers, models and simulations; presented original research at a national conference.',
    technologies: ['Mathematical modeling', 'Scientific inquiry', 'Simulation'],
    featured: true,
  },
  {
    title: 'Lucy Mathematics Club',
    category: 'Mathematics education',
    status: 'Completed',
    description: 'A school mathematics community built around peer-led problem solving, competitions, and professor seminars.',
    contribution: 'Founder and president; developed supplementary mathematical learning resources with peers.',
    technologies: ['Peer teaching', 'Olympiad preparation', 'Educational outreach'],
    featured: true,
  },
  {
    title: 'International Youth Math Challenge',
    category: 'Educational outreach',
    status: 'Ongoing',
    description: 'Mathematics outreach in Ethiopia through the International Youth Math Challenge.',
    contribution: 'Ambassador; organized information sessions, promoted participation, and mentored students.',
    technologies: ['Mentorship', 'Outreach', 'Mathematics'],
    featured: false,
  },
  {
    title: 'GTKA Intelligence',
    category: 'Personal portfolio',
    status: 'Completed',
    description: 'A responsive academic portfolio for my mathematics, research, and educational work.',
    contribution: 'Personal portfolio and identity; the site is not a separate AI product.',
    technologies: ['React', 'TypeScript', 'Vite'],
    repositoryUrl: 'https://github.com/gutatkebede-coder/guta-portfolio',
    featured: false,
  },
];

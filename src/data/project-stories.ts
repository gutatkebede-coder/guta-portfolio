export type Story = {
  kind: 'network' | 'model' | 'learning' | 'outreach' | 'code';
  theme: string;
  question: string;
  steps: {title: string; description: string}[];
  metrics?: {value: string; label:string}[];
  outcome: string;
  scope: string;
};
export const projectStories: Record<string,Story> = {
  'gada-ethio-mathematics-olympiad': {
    kind:'network', theme:'Access to mathematical problem-solving',
    question:'How can more students discover challenging mathematics?',
    steps:[
      {title:'Design problems',description:'Developed Olympiad-style questions to invite mathematical reasoning.'},
      {title:'Create structure',description:'Authored scoring rubrics and training materials for the competition.'},
      {title:'Extend opportunity',description:'Co-founded and led a mathematics competition initiative reaching schools across Ethiopia.'}
    ],
    metrics:[{value:'2',label:'Editions'},{value:'4,500+',label:'Students reached'},{value:'200',label:'Participating schools'}],
    outcome:'The initiative reached more than 4,500 students from 200 schools across two editions.',
    scope:'Participation figures describe the initiative’s collective reach, rather than individual students directly mentored. Competition materials are not yet linked here.'
  },
  'independent-stem-research': {
    kind:'model', theme:'Mathematics as a language for inquiry',
    question:'What can mathematical models reveal, and where do their assumptions limit them?',
    steps:[
      {title:'Formulate',description:'Explore questions in renewable energy, physics and chemistry.'},
      {title:'Model',description:'Use mathematical reasoning and computation to investigate systems.'},
      {title:'Communicate',description:'Develop papers and simulations; presented original research at a national conference.'}
    ],
    outcome:'Independent research papers, models, simulations and national conference presentation.',
    scope:'These are independent student investigations. The portfolio does not claim peer-reviewed publication or include unverified results; individual reports may be added when ready for public sharing.'
  },
  'lucy-mathematics-club': {
    kind:'learning', theme:'Learning mathematics together',
    question:'How can a school community make advanced mathematics more accessible?',
    steps:[
      {title:'Build a community',description:'Founded and led the Lucy Mathematics Club in secondary school.'},
      {title:'Exchange ideas',description:'Organized peer-led problem-solving, competitions and professor seminars.'},
      {title:'Share resources',description:'Developed supplementary mathematics learning materials with peers.'}
    ],
    outcome:'A peer-led mathematics community and supplementary learning resources.',
    scope:'The club was a collaborative school initiative. The portfolio highlights its activities without attributing all team outcomes to one person.'
  },
  'international-youth-math-challenge': {
    kind:'outreach',theme:'Encouraging mathematical participation',
    question:'How can mathematics opportunities reach more students?',
    steps:[
      {title:'Introduce',description:'Organized information sessions for students in Ethiopia.'},
      {title:'Encourage',description:'Promoted participation in the mathematics challenge.'},
      {title:'Mentor',description:'Supported students through mathematics outreach and mentoring.'}
    ],
    outcome:'Ongoing outreach in the role of IYMC Ambassador for Ethiopia.',
    scope:'This is an ambassador and educational outreach role, distinct from the competition’s official results.'
  },
  'gtka-intelligence': {
    kind:'code',theme:'Making academic work easier to explore',
    question:'How can a portfolio communicate research, education and mathematical interests clearly?',
    steps:[
      {title:'Organize',description:'Present academic milestones, educational initiatives and research interests in distinct sections.'},
      {title:'Build',description:'Develop a responsive React and TypeScript portfolio.'},
      {title:'Connect',description:'Provide searchable navigation, an academic brief and public professional contact links.'}
    ],
    outcome:'A deployed, responsive academic portfolio and a public code repository.',
    scope:'GTKA Intelligence is the portfolio identity, not a claim of a separate AI company or commercial product.'
  }
};

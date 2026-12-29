import { honors, profile } from './profile';
import { projects } from './projects';
import { researchInterests } from './research';
import { contactLinks, socialLinks } from './social-links';
import { communityImpact } from './community';
import { skills } from './skills';

export type AssistantLink = {
  label: string;
  href: string;
};

export type AssistantAnswer = {
  text: string;
  links?: AssistantLink[];
  needsHandoff?: boolean;
};

type Topic = {
  patterns: RegExp[];
  answer: () => AssistantAnswer;
};

const route = (label: string, href: string): AssistantLink => ({ label, href });
const findProject = (title: string) => projects.find((project) => project.title === title);
const projectAnswer = (title: string): AssistantAnswer => {
  const project = findProject(title);
  if (!project) return unknownAnswer();
  return {
    text: `${project.title}: ${project.description}\n\nGuta's role: ${project.contribution}`,
    links: [route('Explore selected projects', '/projects')],
  };
};
const exam = () => ({
  text: `Guta's academic record lists ${profile.academicRecord.map(({ label, value }) => `${label}: ${value}`).join('; ')}.`,
  links: [route('Academic record and honors', '/honors')],
});
const contactAnswer = (): AssistantAnswer => ({
  text: `You can contact Guta at ${socialLinks.email}. For research, mathematical education and collaboration inquiries, use the Contact page or the email option below.`,
  links: [route('Contact page', '/contact')],
  needsHandoff: true,
});
const unknownAnswer = (): AssistantAnswer => ({
  text: 'I don\'t have a reliable answer to that in Guta\'s public portfolio. If you\'d like a personal response, you can prepare an email to Guta with your question. Nothing is sent automatically.',
  needsHandoff: true,
});
const topics: Topic[] = [
  {
    patterns: [/\b(?:euee|exam scores?|entrance exam(?:ination)?|national exam(?:ination)?|gpa|grade point average|class rank|mathematics score|math score|537|100\/100|96\.415)\b/i, /\b(?:grades?|academic record|academic performance|test scores?)\b/i],
    answer: exam,
  },
  {
    patterns: [/\b(?:eamo|east african math(?:ematical|ematics)? olympiad|east africa(?:n)? olympiad)\b/i],
    answer: () => ({ text: `${honors[0].title} (${honors[0].year}): ${honors[0].detail}`, links: [route('See honors', '/honors')] }),
  },
  {
    patterns: [/\b(?:ethiopian national mathematics olympiad|national (?:math(?:ematics)?|math(?:ematical)?) olympiad)\b/i],
    answer: () => ({ text: `${honors[1].title} (${honors[1].year}): ${honors[1].detail}`, links: [route('See honors', '/honors')] }),
  },
  {
    patterns: [/\b(?:gada[- ]?ethio|gada olympiad|4500|4,500|200 schools)\b/i],
    answer: () => projectAnswer('Gada-Ethio Mathematics Olympiad'),
  },
  {
    patterns: [/\b(?:lucy(?: mathematics)? club|school math(?:ematics)? club|peer[- ]led problem solving)\b/i],
    answer: () => projectAnswer('Lucy Mathematics Club'),
  },
  {
    patterns: [/\b(?:iymc|international youth math challenge|math ambassador|mathematics ambassador)\b/i],
    answer: () => projectAnswer('International Youth Math Challenge'),
  },
  {
    patterns: [/\b(?:charity|charitable|fundraising|community service|volunteer)\b/i],
    answer: () => {
      const club = communityImpact.find(({ initiative }) => initiative === 'Charity Club');
      return { text: club ? `${club.description} ${club.impact}` : 'Guta has participated in educational outreach and community service.', links: [route('See education and community journey', '/journey')] };
    },
  },
  {
    patterns: [/\b(?:taekwondo|martial arts|black belt|coaching)\b/i],
    answer: () => ({ text: 'Guta holds a Taekwondo black belt and has experience assisting with coaching.', links: [route('About Guta', '/about')] }),
  },
  {
    patterns: [/\b(?:research papers?|publications?|published papers?|journal|manuscripts?|abstracts?|preprints?|research downloads?|research pdf)\b/i],
    answer: () => ({
      text: 'Guta has worked on independent STEM investigations in renewable energy, physics and chemistry, developing research papers, models and simulations. Individual manuscripts are not publicly posted on this portfolio, and it does not claim a journal publication record. For copies or specific research questions, please contact Guta.',
      links: [route('Research page', '/research'), route('Contact Guta', '/contact')],
      needsHandoff: true,
    }),
  },
  {
    patterns: [/\b(?:research|modeling|modelling|simulation|simulations|science|physics|chemistry|renewable energy|probability|uncertainty|scientific computation)\b/i],
    answer: () => ({
      text: `His research interests include ${researchInterests.map(({ title }) => title.toLowerCase()).join(', ')}. His independent work explores renewable energy, physics, chemistry, and scientific modeling.`,
      links: [route('Explore research interests', '/research')],
    }),
  },
  {
    patterns: [/\b(?:honou?rs?|awards?|achievements?|medals?|distinctions?|olympiads?|competitions?)\b/i],
    answer: () => ({
      text: `The portfolio lists these distinctions: \n${honors.map((honor) => `• ${honor.title}${honor.year ? ` (${honor.year})` : ''}: ${honor.detail}`).join('\n')}`,
      links: [route('See the full honors page', '/honors')],
    }),
  },
  {
    patterns: [/\b(?:skills?|programming|python|coding|artificial intelligence|machine learning|android|data analysis|technical training|certifications?)\b/i],
    answer: () => ({
      text: `Guta's skill areas include ${skills.map(({ title }) => title.toLowerCase()).join('; ')}. The Skills page describes his learning, practice and experience rather than claiming expert proficiency.`,
      links: [route('See the skills page', '/skills')],
    }),
  },
  {
    patterns: [/\b(?:projects?|portfolio work|selected work|what (?:has|did) (?:he|guta) (?:build|make|do|work on))\b/i],
    answer: () => ({
      text: `Guta's selected work includes ${projects.map(({ title }) => title).join('; ')}. Each project page lists his contribution and status.`,
      links: [route('Explore projects', '/projects')],
    }),
  },
  {
    patterns: [/\b(?:github|source code|repository|repo|open[- ]source)\b/i],
    answer: () => ({ text: 'Guta’s public GitHub profile is linked here. The portfolio source is available in the guta-portfolio repository.', links: [route('GitHub profile', socialLinks.githubProfileUrl), route('Portfolio repository', 'https://github.com/gutatkebede-coder/guta-portfolio')] }),
  },
  {
    patterns: [/\b(?:linkedin|telegram|instagram|substack|social media|socials)\b/i],
    answer: () => ({
      text: 'Guta has public profiles on LinkedIn, GitHub, Substack, Telegram and Instagram.',
      links: contactLinks.filter(({ platform }) => platform !== 'gmail').map(({ label, url }) => route(label, url)),
    }),
  },
  {
    patterns: [/\b(?:email|gmail|contact|reach|message|collaborate|collaboration|connect|get in touch|speak to|talk to|ask guta|send a message)\b/i],
    answer: contactAnswer,
  },
  {
    patterns: [/\b(?:school|education|educated|graduate|graduation|study|studied|high school|university|college|student)\b/i],
    answer: () => ({
      text: `Guta graduated from ${profile.institution} in 2025. His focus is mathematics and scientific computing. His portfolio describes his secondary education and current independent work.`,
      links: [route('Education and background', '/about'), route('Academic journey', '/journey')],
    }),
  },
  {
    patterns: [/\b(?:website|gtka intelligence|portfolio site|cinematic|night mode|theme|display mode|background)\b/i],
    answer: () => ({
      text: 'GTKA Intelligence is Guta’s personal academic portfolio. It presents his mathematics, research, academic journey and contact information. The Display menu allows visitors to choose Light, Night or System colors and Classic, Interactive, Animated or Cinematic experiences.',
      links: [route('Go to the homepage', '/')],
    }),
  },
  {
    patterns: [/\b(?:where (?:is|was) (?:guta|he) (?:from|based)|ethiopia|oromia|fitche|nationality|country|location|where are you from)\b/i],
    answer: () => ({ text: 'Guta is based in Ethiopia and attended secondary school in Fitche, Oromia.', links: [route('About Guta', '/about')] }),
  },
  {
    patterns: [/\b(?:mission|philosophy|values|goal|aspiration|interest|passion)\b/i],
    answer: () => ({ text: `Guta's focus is mathematics and scientific computing. His stated mission is to ${profile.mission.charAt(0).toLowerCase() + profile.mission.slice(1)}`, links: [route('About Guta', '/about'), route('Research interests', '/research')] }),
  },
  {
    patterns: [/\b(?:who (?:is|are) (?:guta|you)|tell me (?:about|more about) (?:guta|you|him)|bio(?:graphy)?|about (?:guta|him)|introduce (?:yourself|guta)|full name)\b/i],
    answer: () => ({ text: `Guta Teshome Kebede is an Ethiopian mathematics enthusiast and independent STEM researcher. He is a ${profile.academicStage.toLowerCase()} and is interested in mathematics, scientific computing and accessible mathematics education.`, links: [route('Read his background', '/about')] }),
  },
];

export function answerPortfolioQuestion(question: string): AssistantAnswer {
  const q = question.trim().replace(/[\u2018\u2019]/g, '\'').replace(/\s+/g, ' ');
  if (!q) return { text: 'Please type a question about the portfolio.' };
  if (/^(?:hello|hi|hey|good morning|good afternoon|good evening|greetings)[!.?\s]*$/i.test(q)) return { text: 'Hello! Welcome to Guta’s portfolio. Ask me about his education, research, projects, honors or contact details.' };
  if (/^(?:thanks|thank you|thank you very much|great|okay|ok)[!.?\s]*$/i.test(q)) return { text: 'You’re welcome! Ask another question whenever you like.' };
  // Do not look up or disclose private or unlisted contact or identity details.
  if (/\b(?:password|secret|token|private key|home address|street address|phone number|passport|birth date|date of birth|birthday|financial|bank account|parent|sibling|family|relationship|religion|age)\b/i.test(q)) {
    return { text: 'I only answer using information deliberately shared on this public website. I don’t provide private personal details. You may contact Guta directly if you have an appropriate question.', needsHandoff: true };
  }
  if (/^(?:who are you|what are you|what(?:'s| is) your name|are you guta)[!.?\s]*$/i.test(q)) {
    return { text: 'I’m Urji, Guta’s automated portfolio guide, not Guta himself. I answer from the public information on this website and can help you contact him.' };
  }
  if (/\b(?:how (?:can|do|may) i (?:contact|reach|email|message|connect|collaborate)|email (?:address|guta|him)|contact (?:guta|him)|send (?:guta|him) (?:a )?message|collaborat(?:e|ion) (?:with|inquiry|opportunity))\b/i.test(q)) return contactAnswer();
  const topic = topics.find(({ patterns }) => patterns.some((pattern) => pattern.test(q)));
  return topic ? topic.answer() : unknownAnswer();
}

export function makeQuestionEmail(question: string) {
  const subject = 'Question from your portfolio';
  const body = `Hello Guta,\n\nI visited your portfolio and would like to ask:\n\n${question.trim()}\n\nThank you.\n`;
  const mailto = `mailto:${socialLinks.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(socialLinks.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { mailto, gmail };
}

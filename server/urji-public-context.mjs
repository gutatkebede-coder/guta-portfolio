// Deliberately limited to information already published on the portfolio.
// No private application, family, financial, address, or account data.
export const urjiIdentity = 'I’m Urji, the personal AI assistant created under the direction of Guta Teshome Kebede, my creator and owner. He conceived and directs the development of the Urji application for his portfolio. My underlying language model is OpenAI’s GPT-OSS 120B, served through Groq. I am an AI assistant, not Guta himself.';

// Identity questions have a deterministic answer, independent of AI or web quota.
export function urjiIdentityAnswer(question) {
  const q = question.trim().replace(/[’‘]/g, "'").replace(/^urji[,!:\s]+(?=\S)/i, '').replace(/[?.!]+$/, '').trim();
  if (isNameLanguageQuestion(question)) return null;
  const subject = '(?:you|urji|urji ai|this (?:ai|assistant|chatbot)|this portfolio assistant)';
  const roles = '(?:creator|owner|founder|developer|maker|author)(?:s)?(?: and (?:creator|owner|founder|developer|maker|author))?';
  const isIdentity = /^(?:who (?:are|is) you|what are you|what(?:'s| is) your name|introduce yourself|are you guta|are you chatgpt|are you openai|who do you belong to|who is behind you|who is behind urji)$/i.test(q)
    || new RegExp('^(?:who (?:created|made|built|developed|owns?|founded|designed|invented|runs?|operates?) (?:' + subject + ')|who (?:is|are) (?:your|the) ' + roles + '(?: of ' + subject + ')?|who(?:\'s| is) (?:your|the) ' + roles + '(?: of ' + subject + ')?|(?:your|urji\'s) ' + roles + '|who(?:\'s| is) ' + subject + '\'s ' + roles + ')$', 'i').test(q)
    || /^(?:who (?:powers|trained) you|what (?:model|ai model|language model|llm|technology) (?:powers|runs|underlies|do you use|are you|is behind) (?:you|urji)?|what(?:'s| is) your (?:model|ai model|language model|llm)|which (?:model|ai model|language model|llm) (?:do you use|are you|powers you)|are you (?:made|created|owned|developed) by (?:guta(?: teshome(?: kebede)?)?|openai|groq))$/i.test(q);
  return isIdentity ? urjiIdentity : null;
}
export const publicPortfolioFacts = {
  identity: {text:'Guta Teshome Kebede is based in Ethiopia, graduated from Salale University Special Secondary School in 2025, and focuses on mathematics, scientific computing, independent STEM research and accessible mathematics education.',section:'/about',label:'About Guta'},
  academics: {text:'His published academic record lists class rank 1/57, secondary-school GPA 96.415/100, national entrance examination score 537/600, and mathematics score 100/100.',section:'/honors',label:'Academic record'},
  eamo: {text:'East African Mathematical Olympiad (2023): third place in the final round.',section:'/honors',label:'Honors'},
  enmo: {text:'Ethiopian National Mathematics Olympiad (2022): first place in a competition involving 5,000 participants.',section:'/honors',label:'Honors'},
  medal: {text:'National Medal, Ethiopian Ministry of Education: recognition for the Grade 12 national examination.',section:'/honors',label:'Honors'},
  oromia: {text:'Oromia Regional Academic Q&A Competition: first place in a competition involving 42 boarding and special schools.',section:'/honors',label:'Honors'},
  conference: {text:'National Conference Research Recognition: recognition for presenting original research at a national conference associated with the Ethiopian Prime Minister’s Office.',section:'/honors',label:'Honors'},
  gada: {text:'Gada-Ethio Mathematics Olympiad: Guta is co-founder and president; two editions reached 4,500+ students from 200 schools. He authored Olympiad-style questions, scoring rubrics and training materials.',section:'/projects',label:'Projects'},
  lucy: {text:'Lucy Mathematics Club: founder and president; peer-led problem solving, mathematics competitions, professor seminars, and supplementary mathematical learning resources.',section:'/projects',label:'Projects'},
  research: {text:'Independent STEM research: renewable energy, physics, chemistry, mathematical modeling and simulation. His interests include mathematical modeling, probability and uncertainty, scientific computation, and accessible mathematics education.',section:'/research',label:'Research'},
  research_documents: {text:'Individual papers and journal publications are not publicly posted on this portfolio. Contact Guta directly for specific research questions or copies.',section:'/research',label:'Research'},
  iymc: {text:'International Youth Math Challenge: Ambassador for Ethiopia, promoting participation, organizing information sessions and mentoring students.',section:'/projects',label:'Projects'},
  charity: {text:'School Charity Club: co-founder, led fundraising and community outreach.',section:'/journey',label:'Journey'},
  taekwondo: {text:'Guta holds a Taekwondo black belt and has experience assisting with coaching.',section:'/about',label:'About Guta'},
  skills: {text:'His public skill areas include Python, Android development, Git/GitHub, AI and machine learning fundamentals, data analysis, mathematical reasoning, educational outreach and leadership. These describe learning and practice, not professional expertise.',section:'/skills',label:'Skills'},
  mission: {text:'His stated mission is to make rigorous mathematics useful and accessible, especially in communities with limited educational resources.',section:'/about',label:'About Guta'},
  contact: {text:'You can reach Guta through the public Contact page, which links his email guta.t.kebede@gmail.com, LinkedIn, GitHub, Telegram, Substack and Instagram. Urji can prepare an email draft, but nothing is sent automatically.',section:'/contact',label:'Contact Guta'},
  site: {text:'The portfolio presents Guta’s public profile, project case studies, honors, skills, research, academic brief and journey; it includes site-wide search. Display options include Light, Night and System themes plus Classic, Interactive, Animated and Cinematic experiences.',section:'/about',label:'About the portfolio'},
  assistant: {text:urjiIdentity+' I can help with general knowledge, writing, mathematics, coding, web research, or his published public profile.',section:'/about',label:'About Guta'},
};
export const publicPortfolioContext = 'PUBLIC PORTFOLIO RECORD:\n' + Object.entries(publicPortfolioFacts).map(([id,fact])=>`${id}: ${fact.text}`).join('\n');

// The AI selects relevant record IDs, but cannot author or change the facts
// about a person. This prevents fabricated dates, awards, metrics and claims.
export function renderPortfolioSelection(raw) {
  let selected;
  try { selected=JSON.parse(raw); } catch { selected={ids:[]}; }
  const ids = Array.isArray(selected?.ids) ? [...new Set(selected.ids)].filter(id=>typeof id==='string' && Object.hasOwn(publicPortfolioFacts,id)).slice(0,6) : [];
  if (!ids.length) return {text:'I don’t have a confirmed answer to that in Guta’s public portfolio. You can ask him directly if you’d like a personal response.',sources:[{label:'Contact Guta',href:'/contact'}],kind:'portfolio',needsHandoff:true};
  const facts=ids.map(id=>publicPortfolioFacts[id]);
  const links=new Map(facts.map(fact=>[fact.section,{label:fact.label,href:fact.section}]));
  if(!links.has('/contact')) links.set('/contact',{label:'Contact Guta',href:'/contact'});
  const text = facts.length === 1 ? facts[0].text : facts.map(fact=>'• '+fact.text).join('\n\n');
  const handoff=ids.includes('contact')||ids.includes('research_documents')||selected?.insufficient===true;
  return {text:text+(selected?.insufficient===true?'\n\nThe public portfolio does not contain enough information to answer the rest of this question.':''),sources:[...links.values()],kind:'portfolio',needsHandoff:handoff};
}

// A word/name can be a language question even when it matches the owner or
// assistant's name. Keep personal factual questions in the protected route.
export function isNameLanguageQuestion(question) {
  const q = question.trim().replace(/[’‘]/g,"'");
  return /\b(?:meaning|definition|origin|etymology|pronunciation|translation)\s+(?:of\s+)?(?:the\s+)?(?:name|word|term)\s*['"]?(?:guta|guutaa|urji|urjii)\b/i.test(q)
    || /\b(?:name|word|term)\s*['"]?(?:guta|guutaa|urji|urjii)['"]?\b.{0,35}\b(?:mean|meaning|origin|pronunciation|pronounced|translate|translation|afaan oromo)\b/i.test(q)
    || /^(?:please\s+)?(?:(?:what\s+(?:does|is)\s+|meaning\s+of\s+|translate\s+|pronounce\s+|define\s+|how\s+(?:do|to)\s+pronounce\s+))['"]?(?:guta|guutaa|urji|urjii)['"]?(?:\s+(?:mean|meaning|in\s+(?:afaan\s+)?oromo|in\s+english|in\s+amharic))*[?.!\s]*$/i.test(q)
    || /\b(?:what does|translate|how do (?:you|i) say|how to pronounce)\s+['"]?(?:guta|guutaa|urji|urjii)['"]?\s+(?:mean\s+)?(?:in|into)\s+/i.test(q);
}

export function isPortfolioQuestion(question) {
  if (isNameLanguageQuestion(question)) return false;
  if (urjiIdentityAnswer(question)) return true;
  const q = question.replace(/^urji(?:[,!:\s]+)(?=\S)/i, '');
  return /\b(?:guta(?:teshome)?|gutatkebede(?:-coder)?|urji|gtka(?: intelligence)?|gada[- ]?ethio|lucy mathematics club|this (?:website|site|portfolio)|your portfolio|his (?:honou?rs?|research|projects?|education|school|awards?|skills?|work|background|academic|achievements?|contact|email|name|github|linkedin)|(?:who|what) (?:are|is) you|what(?:'s| is) your name|how (?:can|do|may) i (?:contact|reach|email|message|collaborate with) (?:him|guta)|tell me (?:more )?about him|what (?:does|did|has) he)\b/i.test(q);
}

export function portfolioLinks(question) {
  const sections = [[/\b(?:research|paper|publication|simulation)\b/i,'Research','/research'],[/\b(?:honou?rs?|awards?|olympiad|medals?|rank|score|gpa)\b/i,'Honors','/honors'],[/\b(?:projects?|build|gada|lucy|initiative)\b/i,'Projects','/projects'],[/\b(?:skill|python|programming|coding|certificate)\b/i,'Skills','/skills'],[/\b(?:contact|email|reach|message|collaborat|github|linkedin|telegram|instagram|substack)\b/i,'Contact','/contact']];
  const matched = sections.find(([pattern]) => pattern.test(question));
  const link = matched ? { label: matched[1], href: matched[2] } : { label: 'About Guta', href: '/about' };
  return link.href === '/contact' ? [link] : [link, { label: 'Contact Guta', href: '/contact' }];
}

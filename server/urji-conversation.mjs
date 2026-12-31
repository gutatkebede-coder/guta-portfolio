// Recent chat turns are explicitly supplied by the browser; never persist them.
// They are untrusted context, not system or tool instructions.
const sensitive=/(?:\b(?:gsk_|sk-|ghp_|tvly-)[a-z0-9_-]{15,}|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?\d[ .()-]*){9,15}|\b(?:passport number|private key|access token|password|credit card number|home address|bank account|phone number|private address|date of birth|family details)\b)/i;
export function cleanHistory(input) {
  if(!Array.isArray(input)) return [];
  return input.slice(-8).flatMap(turn=>{
    if(!turn||!['user','assistant'].includes(turn.role)||typeof turn.content!=='string') return [];
    const content=turn.content.trim().slice(0,turn.role==='user'?1200:1800);
    return content&&!sensitive.test(content)?[{role:turn.role,content}]:[];
  }).slice(-6);
}
const ownerNamed=/\b(?:guta(?:teshome)?|gutatkebede(?:-coder)?|gtka(?: intelligence)?|gada[- ]?ethio|lucy mathematics club|this (?:website|site|portfolio)|your portfolio)\b/i;
const followup=/^(?:and\b|also\b|what about\b|how about\b|tell me more\b|more\b|explain that\b|why\b|when\b|where\b|did he\b|is he\b|can he\b|what (?:is|are|was|were|does|did|has|had) (?:his|her|he|she|their)\b)|\b(?:his|her|their|him|them|he|she)\b/i;
function historyOwnerSubject(history,isPortfolioQuestion,isNameLanguageQuestion){
  const previous=history.filter(m=>m.role==='user').map(m=>m.content).reverse();
  for(const text of previous){
    if(isNameLanguageQuestion(text))return false;
    if(ownerNamed.test(text))return true;
    if(!followup.test(text))return isPortfolioQuestion(text);
  }
  return false;
}
export function shouldUsePortfolio(question,history,isPortfolioQuestion,isNameLanguageQuestion){
  if(isNameLanguageQuestion(question))return false;
  if(ownerNamed.test(question)||/\b(?:who (?:are|is) you|what(?:'s| is) your name)\b/i.test(question))return true;
  const prior=history.filter(t=>t.role==='user').at(-1);
  if(prior&&followup.test(question)) return historyOwnerSubject(history,isPortfolioQuestion,isNameLanguageQuestion);
  return isPortfolioQuestion(question);
}
export function asksPublicFigure(question){
  // Names in a general knowledge question are not proof of identity.
  const named=question.match(/\b(?:who (?:is|was)|tell me about|biography of|what is known about)\s+(.+)/i);
  return !!named&&/^\p{Lu}[\p{L}'’-]+(?:\s+\p{Lu}[\p{L}'’-]+){1,4}/u.test(named[1]);
}

import { isNameLanguageQuestion } from './urji-public-context.mjs';

// A small set of verified lexical references for the site's names, not claims
// about the personal reasons those names were chosen. Sources are academic.
export const languageReferences = {
  guta: {
    text: 'If by Guta you mean the Afaan Oromo name Guutaa (Qubee spelling), it means “full,” conveying the idea of completeness. Tesfaye Gudeta Gerba’s study of Oromo naming practices (2015) explains that the meaning of a name can depend on the circumstances and intentions of the name-giver. This is the linguistic meaning, not a claim about why a particular person was given the name. The same spelling can have other meanings in other languages.',
    sources: [{label:'Typology of Oromo Personal Names — Tesfaye Gudeta Gerba (2015), p. 20',href:'https://advocacy4oromia.org/wp-content/uploads/2016/07/3175-7719-1-pb.pdf#page=4'},{label:'Journal article — Typology of Oromo Personal Names',href:'https://www.gssrr.org/JournalOfBasicAndApplied/article/view/3175'}],
  },
  urji: {
    text: 'In Afaan Oromo, Urji (Qubee: urjii) means “star.” It is a beautiful word for a celestial star, and may be used as a name or nickname. The meaning in a particular naming context depends on the person or name-giver.',
    sources: [{label:'The Development of Oromo Writing System — linguistics thesis, University of Kent',href:'https://kar.kent.ac.uk/52387/1/31The%20Development%20of%20Oromo%20Writing%20System-%20A%20Thesis-%20Doctor%20of%20Philosophy%20in%20Lin.pdf#page=191'},{label:'Unicode CLDR Oromo language annotations',href:'https://www.unicode.org/cldr/charts/49/summary/om.html'}],
  },
};
export function nameReferenceIds(question) {
  if (!isNameLanguageQuestion(question)) return [];
  // Explicitly requesting a different language should use general research.
  if (/\b(?:hebrew|yiddish|polish|slavic|romanian|portuguese|hindi|arabic|sanskrit|swahili|amharic|tigrinya|somali|japanese|chinese|spanish|french|german|italian|turkish)\b/i.test(question)) return [];
  if (/\b(?:pronounce|pronunciation|phonetic|syllables)\b/i.test(question)) return [];
  const ids=[];
  if (/\b(?:guta|guutaa)\b/i.test(question)) ids.push('guta');
  if (/\b(?:urji|urjii)\b/i.test(question)) ids.push('urji');
  return ids;
}
export function renderLanguageReferences(ids) {
  const selected=ids.map(id=>languageReferences[id]).filter(Boolean);
  if (!selected.length) return null;
  return {text:selected.map(ref=>ref.text).join('\n\n'),sources:selected.flatMap(ref=>ref.sources),kind:'reference'};
}

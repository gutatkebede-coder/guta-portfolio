import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { answerPortfolioQuestion, makeQuestionEmail } = await server.ssrLoadModule('/src/data/assistant-knowledge.ts');
  const tests = [
    ['Hello', /welcome/i],
    ['Tell me about Guta', /Guta Teshome Kebede/],
    ['What is his national exam score?', /537\/600/],
    ['Tell me about the Gada-Ethio Mathematics Olympiad', /4,500\+/],
    ['What does he research?', /renewable energy/],
    ['Show his awards', /East African Mathematical Olympiad/],
    ['How can I contact Guta?', /guta\.t\.kebede@gmail\.com/],
    ['Tell me about Guta’s school', /Salale University Special Secondary School/],
    ['What is his GitHub?', /public GitHub profile/],
    ['What is his private password?', /private personal details/],
    ['Can I schedule a meeting next Friday?', /reliable answer/],
  ];
  for (const [question, expected] of tests) {
    const result = answerPortfolioQuestion(question);
    assert.match(result.text, expected, question);
  }
  assert.equal(answerPortfolioQuestion('Can I schedule a meeting next Friday?').needsHandoff, true);
  assert.equal(answerPortfolioQuestion('What are his research publications?').needsHandoff, true);
  const incoming = 'Can we discuss a collaborative project? & thanks!';
  const { mailto, gmail } = makeQuestionEmail(incoming);
  assert.match(mailto, /^mailto:guta\.t\.kebede@gmail\.com\?/);
  assert.equal(new URL(gmail).searchParams.get('to'), 'guta.t.kebede@gmail.com');
  assert.match(new URL(gmail).searchParams.get('body'), /Can we discuss a collaborative project\? & thanks!/);
  console.log('Passed', tests.length, 'portfolio answer cases and email-draft checks.');
} finally {
  await server.close();
}

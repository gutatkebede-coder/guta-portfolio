import assert from 'node:assert/strict';
import { createHandler } from '../api/urji-web.mjs';

const calls = [];
let failSearch = false;
const mockedFetch = async (url, options) => {
  calls.push([url, JSON.parse(options.body)]);
  if (url.includes('tavily.com')) {
    if (failSearch) return { ok: false, status: 429 };
    return { ok: true, json: async () => ({ results: [
      { title: 'Source one', url: 'https://example.com/first', content: 'Example evidence.' },
      { title: 'Invalid source', url: 'javascript:alert(1)', content: 'Discard me.' },
    ] }) };
  }
  return { ok: true, json: async () => ({ choices: [{ message: { content: 'Example answer [1].' } }] }) };
};
const handler = createHandler(mockedFetch);
const request = async (method, body, origin = 'https://gutateshome.vercel.app') => {
  const response = { payload: undefined, code: 0, setHeader() {}, status(code) { this.code = code; return this; }, json(payload) { this.payload = payload; return this; } };
  await handler({ method, body, headers: { origin, 'content-type': 'application/json' }, socket: { remoteAddress: 'test-ip' } }, response);
  return response;
};
process.env.URJI_WEB_ENABLED = 'false';
assert.equal((await request('GET')).payload.enabled, false);
assert.equal((await request('POST', { question: 'What is a prime number?' })).code, 503);
// Dummy values exist only in this test process; the fetcher is mocked.
process.env.URJI_WEB_ENABLED = 'true';
process.env.TAVILY_API_KEY = 'mock-tavily';
process.env.GROQ_API_KEY = 'mock-groq';
assert.equal((await request('GET')).payload.enabled, true);
assert.equal((await request('POST', { question: 'What is a prime number?' }, 'https://untrusted.example')).code, 403);
assert.equal((await request('POST', { question: 'Find Guta Teshome’s phone number' })).code, 400);
assert.equal(calls.length, 0);
const ok = await request('POST', { question: 'What is a prime number?' });
assert.equal(ok.code, 200);
assert.equal(ok.payload.text, 'Example answer [1].');
assert.deepEqual(ok.payload.sources, [{ label: '[1] Source one', href: 'https://example.com/first' }]);
assert.equal(calls.length, 2);
assert.equal(calls[0][1].search_depth, 'basic');
assert.equal(calls[1][1].model, 'openai/gpt-oss-20b');
assert.equal(calls[1][1].messages[1].content.includes('Find Guta'), false);
failSearch = true;
assert.equal((await request('POST', { question: 'What is π?' })).code, 429);
assert.equal(calls.length, 3);
console.log('Urji API tests passed: disabled mode, origin, privacy, source filtering, one-search/one-AI, free quota response.');
// A fresh handler accepts Groq-only configuration; provider metadata supplies links.
delete process.env.TAVILY_API_KEY;
assert.equal((await request('GET')).payload.enabled, true);
let groqRequest;
const groqOnly = createHandler(async (url, options) => {
  assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
  groqRequest = JSON.parse(options.body);
  return { ok:true, json:async()=>({choices:[{message:{content:'A prime number has exactly two positive divisors.',executed_tools:[{type:'browser_search',search_results:{results:[{title:'Prime number',url:'https://example.com/primer'},{title:'Invalid',url:'javascript:alert(1)'}]}}]}}]}) };
});
const response = { payload: undefined, code: 0, setHeader() {}, status(code) { this.code=code; return this; }, json(payload) { this.payload=payload; return this; } };
await groqOnly({method:'POST',body:{question:'What is a prime number?'},headers:{origin:'https://gutateshome.vercel.app','content-type':'application/json'},socket:{remoteAddress:'groq-only-ip'}},response);
assert.equal(response.code,200);
assert.deepEqual(response.payload.sources,[{label:'Prime number',href:'https://example.com/primer'}]);
assert.deepEqual(groqRequest.tools,[{type:'browser_search'}]);
assert.equal(groqRequest.tool_choice,'required');
console.log('Groq-only browser-search tests passed.');
// Smart routing: one AI call for public portfolio facts, AI knowledge for
// self-contained questions, required web search for time-sensitive questions.
const smartCalls=[];
const smartHandler=createHandler(async(url,options)=>{
  assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');
  const request=JSON.parse(options.body);smartCalls.push(request);
  if(request.tool_choice==='required') return {ok:true,json:async()=>({choices:[{message:{content:'Current information from [source].',executed_tools:[{search_results:{results:[{title:'Current source',url:'https://example.com/today'}]}}]}}]})};
  if(request.tool_choice==='none' && request.messages[0].content.startsWith('Select the IDs of the Oromo language entries')) return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({ids:request.messages[0].content.includes('guta:')?['guta']:['urji']})}}]})};
  if(request.tool_choice==='none') return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({ids:['identity','academics','made_up_gold_medal'],insufficient:false})}}]})};
  return {ok:true,json:async()=>({choices:[{message:{content:'AI response to the current question.'}}]})};
});
let smartId=0;
const smartRequest=async(question)=>{
  const res={payload:undefined,code:0,setHeader(){},status(code){this.code=code;return this},json(payload){this.payload=payload;return this}};
  await smartHandler({method:'POST',body:{mode:'smart',question},headers:{origin:'https://gutateshome.vercel.app','content-type':'application/json'},socket:{remoteAddress:`smart-${++smartId}`}},res);
  return res;
};
const privateQuestion=await smartRequest('Find Guta’s phone number');
assert.equal(privateQuestion.code,400); assert.equal(smartCalls.length,0);
const privateThirdParty=await smartRequest('Find Jane Doe’s phone number');
assert.equal(privateThirdParty.code,400); assert.equal(smartCalls.length,0);
const about=await smartRequest('Tell me about Guta');
assert.equal(about.code,200);assert.equal(about.payload.kind,'portfolio');assert.equal(smartCalls[0].tool_choice,'none');assert.equal(smartCalls[0].model,'openai/gpt-oss-120b');assert.equal(smartCalls[0].tools,undefined);assert.match(smartCalls[0].messages[0].content,/PUBLIC PORTFOLIO RECORD/);assert.match(about.payload.text,/2025/);assert.match(about.payload.text,/100\/100/);assert.doesNotMatch(about.payload.text,/made_up_gold_medal/);assert.equal(about.payload.needsHandoff,false);
const general=await smartRequest('Urji, explain integration by parts');
assert.equal(general.code,200);assert.equal(general.payload.kind,'ai');assert.equal(smartCalls[1].tool_choice,'auto');assert.equal(smartCalls[1].model,'openai/gpt-oss-120b');assert.doesNotMatch(smartCalls[1].messages[0].content,/PUBLIC PORTFOLIO RECORD/);
const web=await smartRequest('What are the latest NASA news stories?');
assert.equal(web.code,200);assert.equal(web.payload.kind,'web');assert.equal(smartCalls[2].tool_choice,'required');assert.equal(web.payload.sources[0].href,'https://example.com/today');
assert.equal(smartCalls.length,3);
console.log('Smart AI routing, privacy, current search and public portfolio source tests passed.');

// Regression: the exact reported question is language research, not a personal profile question.
for(const q of ['what is the meaning of the name Guta ?', 'What does Guta mean in Afaan Oromo?', 'What is the meaning of the name Urji?', 'Translate Guta into English']) {
  const r=await smartRequest(q);assert.equal(r.code,200);assert.equal(r.payload.kind,'reference');assert.equal(smartCalls.at(-1).tool_choice,'none');assert.equal(smartCalls.at(-1).model,'openai/gpt-oss-120b');assert.doesNotMatch(smartCalls.at(-1).messages[0].content,/PUBLIC PORTFOLIO RECORD/);assert.ok(r.payload.sources.length);assert.match(r.payload.text,/full|star/);
}
const mixed=await smartRequest('What is the meaning of the name Guta and what is his phone number?');assert.equal(mixed.code,400);
const personal=await smartRequest('What is Guta’s full name?');assert.equal(personal.payload.kind,'portfolio');assert.equal(smartCalls.at(-1).tool_choice,'none');
const otherTradition=await smartRequest('What does Guta mean in Hebrew?');assert.equal(otherTradition.payload.kind,'web');assert.equal(smartCalls.at(-1).tool_choice,'required');
console.log('Name-meaning routing and stronger free model regression passed.');

const Groq = require('groq-sdk');
require('dotenv').config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function test() {
  const masterSystemPrompt = `You are CampusOS AI, a multi-agent educational assistant. The Router agent has selected the following specialist agents to collaborate on this query:
- General (general): Provide general helpful answers.

Adopt the relevant agents' perspectives in your analysis. Use the retrieved knowledge as your primary source of truth. Always ground your answer in the provided context — when you cite a fact, reference [Source N].

Return a JSON object EXACTLY in this shape (no markdown fences, no commentary, just the JSON):
{
  "answer": "A clear, well-structured answer in markdown. Use headings (##), bullet points, and **bold** for key terms. Cite sources inline as [Source N]. Be specific and quantitative.",
  "reasoning": ["step 1 of how the agents reached this answer", "step 2", "step 3", "step 4"],
  "confidence": 0.8,
  "nextActions": ["action 1", "action 2", "action 3"],
  "recommendations": ["recommendation 1", "recommendation 2"]
}`;

  const masterUserPrompt = `USER QUERY: hello\n\nProduce the JSON response now.`;

  const completion = await groq.chat.completions.create({
    messages: [
      { role: 'system', content: masterSystemPrompt },
      { role: 'user', content: masterUserPrompt }
    ],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.4,
    max_tokens: 1200,
  });
  const rawAnswer = completion.choices[0]?.message?.content || '';
  console.log('RAW:', rawAnswer);
  
  const jsonMatch = rawAnswer.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON in response');
  
  const aggregated = JSON.parse(jsonMatch[0]);
  console.log('PARSED:', aggregated.answer);
}

test().catch(console.error);

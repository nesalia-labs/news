import OpenAI from 'openai';
import { z } from 'zod';

const openai = new OpenAI({
  apiKey: process.env.MINIMAX_API_KEY,
  baseURL: 'https://api.minimax.io/v1',
});

const ANALYSIS_PROMPT = `You are a news curator analyzing an article about AI and LLM Agents.

Analyze the article and provide a JSON object with:
1. "summary": A 3-5 sentence summary
2. "hooks": array of 2-3 tweetable hooks (each under 120 characters)
3. "tags": array of 3-5 relevant tags (topic category, sentiment, urgency, audience)

Be accurate and objective. Do not exaggerate or add hype.
Return ONLY valid JSON, no markdown formatting or extra text.`;

const CONTENT_GENERATION_PROMPT = `You are a social media content creator for AI/tech news.

Based on the article analysis, create a JSON object with:
1. "xPost": A draft X post (max 280 characters, hook + link + 2-3 relevant hashtags)
2. "linkedinPost": A draft LinkedIn post (150-300 characters, hook + context + CTA)
3. "imageBrief": A 2-3 sentence description of the image that would accompany this post

Keep the tone professional but engaging. For X, be punchy. For LinkedIn, be more thoughtful.
Always include the article link in both posts.
Return ONLY valid JSON, no markdown formatting or extra text.`;

export const analysisSchema = z.object({
  summary: z.string(),
  hooks: z.array(z.string()),
  tags: z.array(z.string()),
});

export const contentGenerationSchema = z.object({
  xPost: z.string(),
  linkedinPost: z.string(),
  imageBrief: z.string(),
});

function parseJsonResponse<T>(text: string, schema: z.ZodType<T>): T {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No JSON found in response');
  }
  const jsonStr = jsonMatch[0];
  const parsed = JSON.parse(jsonStr);
  return schema.parse(parsed);
}

export async function analyzeArticle(content: string): Promise<z.infer<typeof analysisSchema>> {
  const response = await openai.chat.completions.create({
    model: 'MiniMax-M2',
    messages: [
      { role: 'system', content: ANALYSIS_PROMPT },
      { role: 'user', content: `Article content:\n${content.slice(0, 8000)}` },
    ],
    temperature: 0.7,
  });

  const text = response.choices[0]?.message?.content || '';
  return parseJsonResponse(text, analysisSchema);
}

export async function generateContent(
  articleContent: string,
  analysis: z.infer<typeof analysisSchema>
): Promise<z.infer<typeof contentGenerationSchema>> {
  const response = await openai.chat.completions.create({
    model: 'MiniMax-M2',
    messages: [
      { role: 'system', content: CONTENT_GENERATION_PROMPT },
      {
        role: 'user',
        content: `Article summary: ${analysis.summary}
Article hooks: ${analysis.hooks.join(', ')}
Article tags: ${analysis.tags.join(', ')}

Full article content (for context):
${articleContent.slice(0, 4000)}`,
      },
    ],
    temperature: 0.7,
  });

  const text = response.choices[0]?.message?.content || '';
  return parseJsonResponse(text, contentGenerationSchema);
}

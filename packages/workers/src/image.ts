import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function generateImage(imageBrief: string): Promise<string> {
  const imageModel = 'google/gemini-2.5-flash-image';

  const response = await openai.images.generate({
    model: imageModel,
    prompt: imageBrief,
    size: '1024x1024',
  });

  if (!response.data?.[0]?.url) {
    throw new Error('No image URL returned from OpenRouter');
  }

  return response.data[0].url;
}

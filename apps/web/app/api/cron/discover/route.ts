import { verifySignatureAppRouter } from '@upstash/qstash/nextjs';
import Exa from 'exa-js';
import { db, ideas } from '@complete-web-template/db';

const exa = new Exa(process.env.EXA_API_KEY);

const SEARCH_QUERIES = [
	'AI agents latest news 2026',
	'LLM agents breakthroughs 2026',
	'AI agent frameworks and tools 2026',
	'Autonomous AI agents research 2026',
	'AI agents enterprise adoption 2026',
];

async function handler(_req: Request) {
	try {
		// Fetch existing URLs from DB for deduplication
		const existingIdeas = await db
			.select({ sourceUrl: ideas.sourceUrl })
			.from(ideas);

		const seenUrls = new Set(existingIdeas.map((idea) => idea.sourceUrl));

		const newArticles: Array<{
			title: string;
			sourceUrl: string;
			sourceName: string;
			summary: string;
		}> = [];

		// Run search queries
		for (const query of SEARCH_QUERIES) {
			try {
				const result = await exa.searchAndContents(query, {
					type: 'deep',
					numResults: 10,
					startPublishedDate: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString().split('T')[0],
					highlights: true,
				});

				if (result.results) {
					for (const item of result.results) {
						const url = item.url;
						if (url && !seenUrls.has(url)) {
							seenUrls.add(url);
							newArticles.push({
								title: item.title || 'Untitled',
								sourceUrl: url,
								sourceName: url ? new URL(url).hostname : 'Unknown',
								summary: item.highlights?.join(' ') || '',
							});
						}
					}
				}
			} catch (error) {
				console.error(`[discover] Error searching for "${query}":`, error);
			}
		}

		// Store new articles as draft ideas
		let storedCount = 0;
		for (const article of newArticles) {
			try {
				await db.insert(ideas).values({
					title: article.title,
					sourceUrl: article.sourceUrl,
					sourceName: article.sourceName,
					summary: article.summary,
					hooks: [],
					tags: [],
					xPost: '',
					linkedinPost: '',
					imageBrief: '',
					status: 'draft',
				});
				storedCount++;
			} catch (error) {
				console.error('[discover] Error storing article:', error);
			}
		}

		return new Response(
			JSON.stringify({
				success: true,
				found: newArticles.length,
				stored: storedCount,
			}),
			{ status: 200, headers: { 'Content-Type': 'application/json' } }
		);
	} catch (error) {
		console.error('[discover] Error:', error);
		return new Response(
			JSON.stringify({ error: 'Discovery failed' }),
			{ status: 500, headers: { 'Content-Type': 'application/json' } }
		);
	}
}

export const POST = verifySignatureAppRouter(handler);

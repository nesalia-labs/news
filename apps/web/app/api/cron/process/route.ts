import { verifySignatureAppRouter } from '@upstash/qstash/nextjs';
import { db, ideas, eq, and, isNull } from '@complete-web-template/db';
import { analyzeArticle, generateContent } from '@complete-web-template/workers';

async function handler(req: Request) {
  try {
    const body = await req.json();
    const { ideaId } = body as { ideaId?: number };

    // If ideaId provided, process that specific idea
    // Otherwise process all draft ideas without content
    const query = db
      .select()
      .from(ideas)
      .where(and(isNull(ideas.deletedAt), eq(ideas.status, 'draft')));

    if (ideaId) {
      const result = await db
        .select()
        .from(ideas)
        .where(and(eq(ideas.id, ideaId), isNull(ideas.deletedAt)));
      if (result.length === 0) {
        return new Response(JSON.stringify({ error: 'Idea not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      await processIdea(result[0]);
    } else {
      const draftIdeas = await query;
      for (const idea of draftIdeas) {
        // Skip if already has content
        if (idea.xPost && idea.linkedinPost && idea.imageBrief) {
          continue;
        }
        await processIdea(idea);
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[process] Error:', error);
    return new Response(JSON.stringify({ error: 'Processing failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

async function processIdea(idea: typeof ideas.$inferSelect) {
  try {
    // Analyze the article
    const analysis = await analyzeArticle(idea.summary);

    // Generate content
    const content = await generateContent(idea.summary, analysis);

    // Update the idea
    await db
      .update(ideas)
      .set({
        summary: analysis.summary,
        hooks: analysis.hooks,
        tags: analysis.tags,
        xPost: content.xPost,
        linkedinPost: content.linkedinPost,
        imageBrief: content.imageBrief,
        updatedAt: new Date(),
      })
      .where(eq(ideas.id, idea.id));

    console.log(`[process] Processed idea ${idea.id}: ${idea.title}`);
  } catch (error) {
    console.error(`[process] Error processing idea ${idea.id}:`, error);
  }
}

export const POST = verifySignatureAppRouter(handler);

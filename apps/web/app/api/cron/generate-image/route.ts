import { verifySignatureAppRouter } from '@upstash/qstash/nextjs';
import { db, ideas, eq, and, isNull } from '@complete-web-template/db';
import { generateImage } from '@complete-web-template/workers';

async function handler(req: Request) {
  try {
    const body = await req.json();
    const { ideaId } = body as { ideaId: number };

    // Fetch the approved idea
    const [idea] = await db
      .select()
      .from(ideas)
      .where(
        and(
          eq(ideas.id, ideaId),
          eq(ideas.status, 'approved'),
          isNull(ideas.deletedAt)
        )
      );

    if (!idea) {
      return new Response(JSON.stringify({ error: 'Idea not found or not approved' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!idea.imageBrief) {
      return new Response(JSON.stringify({ error: 'No image brief available' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Generate the image
    const imageUrl = await generateImage(idea.imageBrief);

    // Update the idea with the image URL
    await db
      .update(ideas)
      .set({
        imageUrl,
        updatedAt: new Date(),
      })
      .where(eq(ideas.id, ideaId));

    return new Response(
      JSON.stringify({
        success: true,
        imageUrl,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[generate-image] Error:', error);
    return new Response(JSON.stringify({ error: 'Image generation failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export const POST = verifySignatureAppRouter(handler);

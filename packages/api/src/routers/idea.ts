import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { ideas, eq, and, isNull, gt, desc } from '@complete-web-template/db';
import { publicProcedure, protectedProcedure, createTRPCRouter } from '../init';

const paginatedInput = z.object({
  cursor: z.number().optional(),
  limit: z.number().min(1).max(100).default(20),
});

const statusEnum = z.enum(['draft', 'approved', 'published', 'discarded']);

export const ideaRouter = createTRPCRouter({
  list: protectedProcedure
    .input(z.object({
      ...paginatedInput.shape,
      status: statusEnum.optional(),
    }).optional())
    .query(async ({ input, ctx }) => {
      const limit = input?.limit ?? 20;
      const cursor = input?.cursor;
      const statusFilter = input?.status;

      const whereConditions: ReturnType<typeof isNull>[] = [isNull(ideas.deletedAt)];
      if (cursor !== undefined) {
        whereConditions.push(gt(ideas.id, cursor));
      }
      if (statusFilter) {
        whereConditions.push(eq(ideas.status, statusFilter) as ReturnType<typeof eq>);
      }

      const results = await ctx.db
        .select()
        .from(ideas)
        .where(and(...whereConditions))
        .orderBy(desc(ideas.createdAt))
        .limit(limit + 1);

      const hasMore = results.length > limit;
      const items = hasMore ? results.slice(0, -1) : results;
      const nextCursor = hasMore ? items[items.length - 1]?.id : undefined;

      return { items, nextCursor };
    }),

  byId: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      try {
        const [result] = await ctx.db
          .select()
          .from(ideas)
          .where(and(eq(ideas.id, input.id), isNull(ideas.deletedAt)));
        return result ?? null;
      } catch {
        throw new Error('Failed to fetch idea');
      }
    }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(256),
        sourceUrl: z.string().url(),
        sourceName: z.string().min(1),
        summary: z.string().min(1),
        hooks: z.array(z.string()).default([]),
        tags: z.array(z.string()).default([]),
        xPost: z.string().min(1),
        linkedinPost: z.string().min(1),
        imageBrief: z.string().min(1),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const [result] = await ctx.db
          .insert(ideas)
          .values({
            title: input.title,
            sourceUrl: input.sourceUrl,
            sourceName: input.sourceName,
            summary: input.summary,
            hooks: input.hooks,
            tags: input.tags,
            xPost: input.xPost,
            linkedinPost: input.linkedinPost,
            imageBrief: input.imageBrief,
          })
          .returning();
        return result ?? null;
      } catch (err) {
        console.error('[idea.create] DB error:', err);
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create idea' });
      }
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).max(256).optional(),
        summary: z.string().min(1).optional(),
        hooks: z.array(z.string()).optional(),
        tags: z.array(z.string()).optional(),
        xPost: z.string().min(1).optional(),
        linkedinPost: z.string().min(1).optional(),
        imageBrief: z.string().min(1).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { id, ...updates } = input;
      try {
        const [result] = await ctx.db
          .update(ideas)
          .set({
            ...updates,
            updatedAt: new Date(),
          })
          .where(and(eq(ideas.id, id), isNull(ideas.deletedAt)))
          .returning();
        return result ?? null;
      } catch (err) {
        console.error('[idea.update] DB error:', err);
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update idea' });
      }
    }),

  approve: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const [result] = await ctx.db
          .update(ideas)
          .set({
            status: 'approved',
            updatedAt: new Date(),
          })
          .where(and(eq(ideas.id, input.id), isNull(ideas.deletedAt)))
          .returning();
        return result ?? null;
      } catch (err) {
        console.error('[idea.approve] DB error:', err);
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to approve idea' });
      }
    }),

  publish: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const [result] = await ctx.db
          .update(ideas)
          .set({
            status: 'published',
            publishedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(and(eq(ideas.id, input.id), isNull(ideas.deletedAt)))
          .returning();
        return result ?? null;
      } catch (err) {
        console.error('[idea.publish] DB error:', err);
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to publish idea' });
      }
    }),

  discard: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const [result] = await ctx.db
          .update(ideas)
          .set({
            status: 'discarded',
            deletedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(and(eq(ideas.id, input.id), isNull(ideas.deletedAt)))
          .returning();
        return result ?? null;
      } catch (err) {
        console.error('[idea.discard] DB error:', err);
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to discard idea' });
      }
    }),

  setImageUrl: protectedProcedure
    .input(z.object({ id: z.number(), imageUrl: z.string().url() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const [result] = await ctx.db
          .update(ideas)
          .set({
            imageUrl: input.imageUrl,
            updatedAt: new Date(),
          })
          .where(and(eq(ideas.id, input.id), isNull(ideas.deletedAt)))
          .returning();
        return result ?? null;
      } catch (err) {
        console.error('[idea.setImageUrl] DB error:', err);
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to set image URL' });
      }
    }),

  stats: protectedProcedure.query(async ({ ctx }) => {
    try {
      const [draftCount] = await ctx.db
        .select()
        .from(ideas)
        .where(and(eq(ideas.status, 'draft'), isNull(ideas.deletedAt)));
      const [approvedCount] = await ctx.db
        .select()
        .from(ideas)
        .where(and(eq(ideas.status, 'approved'), isNull(ideas.deletedAt)));
      const [publishedCount] = await ctx.db
        .select()
        .from(ideas)
        .where(and(eq(ideas.status, 'published'), isNull(ideas.deletedAt)));

      return {
        draft: draftCount ? 1 : 0,
        approved: approvedCount ? 1 : 0,
        published: publishedCount ? 1 : 0,
      };
    } catch {
      throw new Error('Failed to fetch stats');
    }
  }),
});

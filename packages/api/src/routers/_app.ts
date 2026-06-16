import { createTRPCRouter } from '../init';
import { postRouter } from './post';
import { ideaRouter } from './idea';

export const appRouter = createTRPCRouter({
  post: postRouter,
  idea: ideaRouter,
});

export type AppRouter = typeof appRouter;

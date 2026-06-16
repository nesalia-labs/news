'use client';

import { useTRPC } from '@/trpc/provider';
import { useQuery } from '@tanstack/react-query';
import { IdeaCard } from '@/components/ideas';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';

export default function DraftsPage() {
  const trpc = useTRPC();

  const { data, isLoading } = useQuery(
    trpc.idea.list.queryOptions({ status: 'draft', limit: 100 })
  );

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeftIcon className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Draft Ideas</h1>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : data?.items && data.items.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((idea) => (
            <IdeaCard
              key={idea.id}
              id={idea.id}
              title={idea.title}
              sourceName={idea.sourceName}
              sourceUrl={idea.sourceUrl}
              summary={idea.summary}
              tags={idea.tags || []}
              status={idea.status}
              imageUrl={idea.imageUrl}
              createdAt={idea.createdAt}
            />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">No draft ideas. Ideas will appear here after discovery runs.</p>
      )}
    </div>
  );
}

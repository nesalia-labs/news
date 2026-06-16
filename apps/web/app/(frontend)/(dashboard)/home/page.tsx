'use client';

import { useTRPC } from '@/trpc/provider';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IdeaCard } from '@/components/ideas';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileTextIcon, CheckCircleIcon, GlobeIcon, ClockIcon } from 'lucide-react';

export default function DashboardHomePage() {
  const trpc = useTRPC();

  const { data: stats, isLoading: statsLoading } = useQuery(
    trpc.idea.stats.queryOptions()
  );

  const { data: recentIdeas, isLoading: ideasLoading } = useQuery(
    trpc.idea.list.queryOptions({ limit: 10 })
  );

  return (
    <div className="container py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">News Curation Dashboard</h1>
        <Link href="/drafts">
          <Button>Review Drafts</Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Drafts</CardTitle>
            <FileTextIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats?.draft || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats?.approved || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
            <GlobeIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsLoading ? '...' : stats?.published || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Last Discovery</CardTitle>
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm">Scheduled via QStash</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Ideas */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Recent Ideas</h2>
        {ideasLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : recentIdeas?.items && recentIdeas.items.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentIdeas.items.map((idea) => (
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
          <p className="text-muted-foreground">No ideas yet. Run the discovery cron to start.</p>
        )}
      </div>
    </div>
  );
}

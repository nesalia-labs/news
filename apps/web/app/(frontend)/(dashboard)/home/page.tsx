'use client';

import { useState } from 'react';
import { useTRPC } from '@/trpc/provider';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IdeaCard } from '@/components/ideas';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileTextIcon, CheckCircleIcon, GlobeIcon, ClockIcon, PlayIcon } from 'lucide-react';

export default function DashboardHomePage() {
	const trpc = useTRPC();
	const [runningDiscovery, setRunningDiscovery] = useState(false);
	const [discoveryResult, setDiscoveryResult] = useState<{ found?: number; stored?: number } | null>(null);

	const { data: stats, isLoading: statsLoading } = useQuery(
		trpc.idea.stats.queryOptions()
	);

	const { data: recentIdeas, isLoading: ideasLoading } = useQuery(
		trpc.idea.list.queryOptions({ limit: 10 })
	);

	const runDiscovery = async () => {
		setRunningDiscovery(true);
		setDiscoveryResult(null);
		try {
			const res = await fetch('/api/cron/discover', { method: 'POST' });
			const data = await res.json();
			setDiscoveryResult(data);
		} catch {
			setDiscoveryResult({ found: 0, stored: 0 });
		} finally {
			setRunningDiscovery(false);
		}
	};

	return (
		<div className="container py-8 space-y-8">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold">News Curation Dashboard</h1>
				<div className="flex gap-3">
					<Button onClick={runDiscovery} disabled={runningDiscovery}>
						<PlayIcon className="h-4 w-4 mr-2" />
						{runningDiscovery ? 'Running...' : 'Run Discovery'}
					</Button>
					<Link href="/drafts">
						<Button variant="outline">Review Drafts</Button>
					</Link>
				</div>
			</div>

			{discoveryResult && (
				<Card className="bg-green-50 border-green-200">
					<CardContent className="py-3">
						<p className="text-sm text-green-700">
							✅ Discovery found {discoveryResult.found} articles, stored {discoveryResult.stored} new ideas
						</p>
					</CardContent>
				</Card>
			)}

			{/* Stats Cards */}
			<div className="grid gap-4 md:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between pb-2">
						<CardTitle className="text-sm font-medium">Drafts</CardTitle>
						<FileTextIcon className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{statsLoading ? '...' : stats?.draft ?? 0}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between pb-2">
						<CardTitle className="text-sm font-medium">Approved</CardTitle>
						<CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{statsLoading ? '...' : stats?.approved ?? 0}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between pb-2">
						<CardTitle className="text-sm font-medium">Published</CardTitle>
						<GlobeIcon className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{statsLoading ? '...' : stats?.published ?? 0}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between pb-2">
						<CardTitle className="text-sm font-medium">Last Discovery</CardTitle>
						<ClockIcon className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-sm">Manual or QStash</div>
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
								tags={idea.tags ?? []}
								status={idea.status}
								imageUrl={idea.imageUrl}
								createdAt={idea.createdAt}
							/>
						))}
					</div>
				) : (
					<p className="text-muted-foreground">No ideas yet. Click "Run Discovery" to start.</p>
				)}
			</div>
		</div>
	);
}

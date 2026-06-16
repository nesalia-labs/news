'use client';

import { useParams, useRouter } from 'next/navigation';
import { useTRPC } from '@/trpc/provider';
import { useQuery } from '@tanstack/react-query';
import { IdeaEditor } from '@/components/ideas';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';

export default function IdeaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const trpc = useTRPC();
  const ideaId = parseInt(params.id as string, 10);

  const { data: idea, isLoading } = useQuery(
    trpc.idea.byId.queryOptions({ id: ideaId })
  );

  if (isLoading) {
    return (
      <div className="container py-8">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="container py-8">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/drafts">
            <Button variant="ghost" size="icon">
              <ArrowLeftIcon className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Idea Not Found</h1>
        </div>
        <p className="text-muted-foreground">This idea does not exist or has been deleted.</p>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/${idea.status === 'draft' ? 'drafts' : idea.status === 'approved' ? 'approved' : 'published'}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeftIcon className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Idea Details</h1>
      </div>

      <IdeaEditor
        idea={idea}
        onApprove={() => router.push('/approved')}
        onDiscard={() => router.push('/drafts')}
        onPublish={() => router.push('/published')}
        onBackToDraft={() => router.push('/drafts')}
      />
    </div>
  );
}

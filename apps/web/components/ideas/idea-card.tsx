'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from './status-badge';
import { TagList } from './tag-list';
import { ImagePreview } from './image-preview';
import { CalendarIcon, ExternalLinkIcon } from 'lucide-react';

type IdeaStatus = 'draft' | 'approved' | 'published' | 'discarded';

interface IdeaCardProps {
  id: number;
  title: string;
  sourceName: string;
  sourceUrl: string;
  summary: string;
  tags: string[];
  status: IdeaStatus;
  imageUrl: string | null;
  createdAt: string;
}

export function IdeaCard({
  id,
  title,
  sourceName,
  sourceUrl,
  summary,
  tags,
  status,
  imageUrl,
  createdAt,
}: IdeaCardProps) {
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Link href={`/ideas/${id}`} className="block">
      <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg font-medium line-clamp-2">{title}</CardTitle>
            <StatusBadge status={status} />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{sourceName}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <CalendarIcon className="h-3 w-3" />
              {formattedDate}
            </span>
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="ml-auto"
            >
              <ExternalLinkIcon className="h-3 w-3" />
            </a>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground line-clamp-2">{summary}</p>
          <TagList tags={tags} />
          {imageUrl && <ImagePreview imageUrl={imageUrl} className="w-full h-24" />}
        </CardContent>
      </Card>
    </Link>
  );
}

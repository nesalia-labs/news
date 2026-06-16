import { Badge } from '@/components/ui/badge';

type IdeaStatus = 'draft' | 'approved' | 'published' | 'discarded';

interface StatusBadgeProps {
  status: IdeaStatus;
}

const statusConfig: Record<IdeaStatus, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
  approved: { label: 'Approved', className: 'bg-green-500/10 text-green-500 border-green-500/20' },
  published: { label: 'Published', className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  discarded: { label: 'Discarded', className: 'bg-gray-500/10 text-gray-500 border-gray-500/20' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.draft;
  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}

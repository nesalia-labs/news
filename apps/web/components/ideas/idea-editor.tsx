'use client';

import { useState } from 'react';
import { useTRPC } from '@/trpc/provider';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImagePreview } from './image-preview';
import { TagList } from './tag-list';

type IdeaStatus = 'draft' | 'approved' | 'published' | 'discarded';

interface Idea {
	id: number;
	title: string;
	sourceUrl: string;
	sourceName: string;
	summary: string;
	hooks: string[];
	tags: string[];
	xPost: string;
	linkedinPost: string;
	imageBrief: string;
	imageUrl: string | null;
	status: IdeaStatus;
	createdAt: string;
	updatedAt: string | null;
	deletedAt: string | null;
	publishedAt: string | null;
}

interface IdeaEditorProps {
	idea: Idea;
	onApprove?: () => void;
	onDiscard?: () => void;
	onPublish?: () => void;
	onBackToDraft?: () => void;
}

export function IdeaEditor({ idea, onApprove, onDiscard, onPublish, onBackToDraft }: IdeaEditorProps) {
	const trpc = useTRPC();
	const queryClient = useQueryClient();
	const [isEditing, setIsEditing] = useState(false);
	const [editedData, setEditedData] = useState({
		title: idea.title,
		summary: idea.summary,
		xPost: idea.xPost,
		linkedinPost: idea.linkedinPost,
		imageBrief: idea.imageBrief,
	});

	const updateMutation = useMutation(
		trpc.idea.update.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: trpc.idea.byId.queryKey({ id: idea.id }) });
				setIsEditing(false);
			},
		})
	);

	const approveMutation = useMutation(
		trpc.idea.approve.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: trpc.idea.byId.queryKey({ id: idea.id }) });
				queryClient.invalidateQueries({ queryKey: trpc.idea.list.queryKey() });
				onApprove?.();
			},
		})
	);

	const discardMutation = useMutation(
		trpc.idea.discard.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: trpc.idea.list.queryKey() });
				onDiscard?.();
			},
		})
	);

	const publishMutation = useMutation(
		trpc.idea.publish.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: trpc.idea.byId.queryKey({ id: idea.id }) });
				queryClient.invalidateQueries({ queryKey: trpc.idea.list.queryKey() });
				onPublish?.();
			},
		})
	);

	const handleSave = () => {
		updateMutation.mutate({ id: idea.id, ...editedData });
	};

	return (
		<div className="space-y-6">
			{/* Article Info */}
			<Card>
				<CardHeader>
					<CardTitle>Article</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3">
					{isEditing ? (
						<div className="space-y-3">
							<div>
								<Label>Title</Label>
								<Input
									value={editedData.title}
									onChange={(e) => setEditedData({ ...editedData, title: e.target.value })}
								/>
							</div>
							<div>
								<Label>Summary</Label>
								<Textarea
									value={editedData.summary}
									onChange={(e) => setEditedData({ ...editedData, summary: e.target.value })}
									rows={4}
								/>
							</div>
						</div>
					) : (
						<>
							<h3 className="font-medium">{idea.title}</h3>
							<p className="text-sm text-muted-foreground">{idea.summary}</p>
							<div className="flex items-center gap-2 text-sm">
								<span className="text-muted-foreground">{idea.sourceName}</span>
								<a
									href={idea.sourceUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="text-primary hover:underline"
								>
									View source →
								</a>
							</div>
						</>
					)}
					<div>
						<Label className="text-muted-foreground">Tags</Label>
						<div className="mt-1">
							<TagList tags={idea.tags} />
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Hooks */}
			{idea.hooks && idea.hooks.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle>Hooks</CardTitle>
					</CardHeader>
					<CardContent>
						<ul className="list-disc pl-5 space-y-1">
							{idea.hooks.map((hook, i) => (
								<li key={i} className="text-sm">{hook}</li>
							))}
						</ul>
					</CardContent>
				</Card>
			)}

			{/* X Post */}
			<Card>
				<CardHeader>
					<CardTitle>X Post</CardTitle>
				</CardHeader>
				<CardContent>
					{isEditing ? (
						<Textarea
							value={editedData.xPost}
							onChange={(e) => setEditedData({ ...editedData, xPost: e.target.value })}
							rows={3}
							maxLength={280}
						/>
					) : (
						<p className="text-sm whitespace-pre-wrap">{idea.xPost}</p>
					)}
					<p className="text-xs text-muted-foreground mt-2">
						{(idea.xPost || '').length}/280 characters
					</p>
				</CardContent>
			</Card>

			{/* LinkedIn Post */}
			<Card>
				<CardHeader>
					<CardTitle>LinkedIn Post</CardTitle>
				</CardHeader>
				<CardContent>
					{isEditing ? (
						<Textarea
							value={editedData.linkedinPost}
							onChange={(e) => setEditedData({ ...editedData, linkedinPost: e.target.value })}
							rows={4}
							maxLength={300}
						/>
					) : (
						<p className="text-sm whitespace-pre-wrap">{idea.linkedinPost}</p>
					)}
					<p className="text-xs text-muted-foreground mt-2">
						{(idea.linkedinPost || '').length}/300 characters
					</p>
				</CardContent>
			</Card>

			{/* Image */}
			<Card>
				<CardHeader>
					<CardTitle>Image</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3">
					{isEditing ? (
						<div>
							<Label>Image Brief</Label>
							<Textarea
								value={editedData.imageBrief}
								onChange={(e) => setEditedData({ ...editedData, imageBrief: e.target.value })}
								rows={2}
							/>
						</div>
					) : (
						<p className="text-sm text-muted-foreground">{idea.imageBrief}</p>
					)}
					<ImagePreview imageUrl={idea.imageUrl} className="w-full max-w-md h-64" />
				</CardContent>
			</Card>

			{/* Actions */}
			<div className="flex flex-wrap gap-3">
				{idea.status === 'draft' && (
					<>
						<Button onClick={() => approveMutation.mutate({ id: idea.id })} disabled={approveMutation.isPending}>
							Approve
						</Button>
						<Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
							{isEditing ? 'Cancel' : 'Edit'}
						</Button>
						{isEditing && (
							<Button onClick={handleSave} disabled={updateMutation.isPending}>
								Save
							</Button>
						)}
						<Button variant="destructive" onClick={() => discardMutation.mutate({ id: idea.id })} disabled={discardMutation.isPending}>
							Discard
						</Button>
					</>
				)}
				{idea.status === 'approved' && (
					<>
						<Button onClick={() => publishMutation.mutate({ id: idea.id })} disabled={publishMutation.isPending}>
							Mark as Published
						</Button>
						<Button variant="outline" onClick={onBackToDraft}>
							Back to Draft
						</Button>
					</>
				)}
			</div>
		</div>
	);
}

import Image from 'next/image';
import { ImageIcon } from 'lucide-react';

interface ImagePreviewProps {
	imageUrl: string | null;
	alt?: string;
	className?: string;
}

export function ImagePreview({ imageUrl, alt = 'Generated image', className = 'w-full h-48' }: ImagePreviewProps) {
	if (!imageUrl) {
		return (
			<div className={`${className} flex items-center justify-center rounded-lg border border-dashed bg-muted`}>
				<div className="text-center text-muted-foreground">
					<ImageIcon className="mx-auto h-8 w-8 mb-2" />
					<p className="text-sm">No image generated yet</p>
				</div>
			</div>
		);
	}

	return (
		<Image
			src={imageUrl}
			alt={alt}
			fill
			className={`${className} rounded-lg object-cover`}
		/>
	);
}

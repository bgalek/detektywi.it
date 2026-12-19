import type { CollectionEntry } from 'astro:content';
import tagsData from '../data/tags.json';

type TagRecord = Record<string, { name: string; slug: string }>;
const TAGS = tagsData as TagRecord;

export function getPostUrl(post: CollectionEntry<'blog'>): string {
	return `/${post.id}/`;
}

export function sortPostsByDate(posts: CollectionEntry<'blog'>[]): CollectionEntry<'blog'>[] {
	return [...posts].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatPolishDate(date: Date): string {
	return date.toLocaleDateString('pl-PL', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	});
}

export function estimateReadingTime(body: string | undefined): number {
	if (!body) return 1;
	const words = body
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}

export function getTagName(slug: string): string {
	return TAGS[slug]?.name ?? slug;
}

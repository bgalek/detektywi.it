import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { getAuthor } from '../data/authors';
import { getPostUrl, sortPostsByDate } from '../utils/blog';

export async function GET(context) {
	const posts = sortPostsByDate(await getCollection('blog'));
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		customData: '<language>pl-PL</language>',
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			author: getAuthor(post.data.author).name,
			link: getPostUrl(post),
		})),
	});
}

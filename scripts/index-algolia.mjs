import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { algoliasearch } from 'algoliasearch';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const contentDirectory = resolve(root, 'src/content/blog');
const dryRun = process.argv.includes('--dry-run');
const tagNames = JSON.parse(await readFile(resolve(root, 'src/data/tags.json'), 'utf8'));
const MAX_RECORD_BYTES = 9000;

if (existsSync(resolve(root, '.env'))) {
	process.loadEnvFile(resolve(root, '.env'));
}

const appId = process.env.ALGOLIA_APP_ID || process.env.PUBLIC_ALGOLIA_APP_ID || 'EIXMQ7VYMV';
const indexName = process.env.ALGOLIA_INDEX_NAME || process.env.PUBLIC_ALGOLIA_INDEX_NAME || 'blog';
const adminApiKey = process.env.ALGOLIA_ADMIN_API_KEY;

const authorNames = {
	admin: 'Bartosz Gałek',
	't-fijalkowski': 'Tomek Fijałkowski',
	janiszt: 'Tomasz Janiszewski',
};

function markdownToText(markdown) {
	return markdown
		.replace(/<!--[\s\S]*?-->/g, ' ')
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/<[^>]*>/g, ' ')
		.replace(/https?:\/\/\S+/g, ' ')
		.replace(/[`*_>#~|]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function limitRecordSize(record) {
	if (Buffer.byteLength(JSON.stringify(record), 'utf8') <= MAX_RECORD_BYTES) {
		return { record, truncated: false };
	}

	const characters = Array.from(record.content);
	let low = 0;
	let high = characters.length;
	while (low < high) {
		const middle = Math.ceil((low + high) / 2);
		const candidate = { ...record, content: `${characters.slice(0, middle).join('')}…` };
		if (Buffer.byteLength(JSON.stringify(candidate), 'utf8') <= MAX_RECORD_BYTES) low = middle;
		else high = middle - 1;
	}

	const limitedRecord = { ...record, content: `${characters.slice(0, low).join('')}…` };
	if (Buffer.byteLength(JSON.stringify(limitedRecord), 'utf8') > MAX_RECORD_BYTES) {
		throw new Error(`Algolia record ${record.objectID} exceeds ${MAX_RECORD_BYTES} bytes without its content.`);
	}
	return { record: limitedRecord, truncated: true };
}

async function waitForAlgoliaTask(client, indexName, taskID, stage) {
	const timeoutMs = 10 * 60 * 1000;
	const pollIntervalMs = 5000;
	const startedAt = Date.now();
	let lastProgressAt = 0;

	console.log(`Waiting for Algolia to publish ${stage} task ${taskID}...`);
	while (true) {
		const { status } = await client.getTask({ indexName, taskID });
		if (status === 'published') {
			console.log(`Algolia ${stage} task published after ${Math.round((Date.now() - startedAt) / 1000)}s.`);
			return;
		}

		const elapsedMs = Date.now() - startedAt;
		if (elapsedMs >= timeoutMs) {
			throw new Error(`Timed out waiting for Algolia ${stage} task ${taskID} after ${timeoutMs / 1000}s (status: ${status}).`);
		}
		if (elapsedMs - lastProgressAt >= 15000) {
			console.log(`Algolia ${stage} task ${taskID} is still ${status} after ${Math.round(elapsedMs / 1000)}s.`);
			lastProgressAt = elapsedMs;
		}
		await new Promise((resolve) => setTimeout(resolve, Math.min(pollIntervalMs, timeoutMs - elapsedMs)));
	}
}

async function findMarkdownFiles(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const nestedFiles = await Promise.all(
		entries.map(async (entry) => {
			const path = resolve(directory, entry.name);
			if (entry.isDirectory()) return findMarkdownFiles(path);
			return entry.isFile() && /\.mdx?$/.test(entry.name) ? [path] : [];
		}),
	);
	return nestedFiles.flat();
}

const markdownFiles = await findMarkdownFiles(contentDirectory);
let truncatedRecords = 0;
const records = await Promise.all(
	markdownFiles.map(async (path) => {
		const source = await readFile(path, 'utf8');
		const { data, content } = matter(source);
		const objectID = relative(contentDirectory, path).replace(/\\/g, '/').replace(/\.mdx?$/, '');
		const authorSlug = String(data.author || 'admin');

		const record = {
			objectID,
			url: `/${objectID}/`,
			title: String(data.title || ''),
			description: String(data.description || ''),
			author: authorNames[authorSlug] || authorSlug,
			tags: Array.isArray(data.tags)
				? data.tags.flatMap((tag) => [String(tag), tagNames[tag]?.name || String(tag)])
				: [],
			content: markdownToText(content),
			pubDate: Date.parse(data.pubDate) || 0,
		};
		const limited = limitRecordSize(record);
		if (limited.truncated) truncatedRecords++;
		return limited.record;
	}),
);

records.sort((a, b) => a.objectID.localeCompare(b.objectID));

if (records.length === 0) {
	throw new Error('No blog posts were found; refusing to clear the Algolia index.');
}

if (dryRun) {
	console.log(
		`Dry run: ${records.length} post records prepared for Algolia index "${indexName}"; ${truncatedRecords} content field(s) shortened to stay below ${MAX_RECORD_BYTES} bytes.`,
	);
	console.log(records.map(({ objectID, url }) => `${objectID} -> ${url}`).join('\n'));
} else {
	if (!adminApiKey) {
		throw new Error('Set ALGOLIA_ADMIN_API_KEY in your environment or .env file before indexing.');
	}

	const client = algoliasearch(appId, adminApiKey);
	const existingIndices = await client.listIndices();
	if (existingIndices.items.some((index) => index.name === indexName)) {
		console.log(`Clearing existing records from Algolia index "${indexName}"...`);
		const { taskID } = await client.clearObjects({ indexName });
		await waitForAlgoliaTask(client, indexName, taskID, 'clear');
	}
	console.log(`Saving ${records.length} records to Algolia index "${indexName}"...`);
	await client.saveObjects({ indexName, objects: records, waitForTasks: true });
	console.log('Applying Polish language settings...');
	const { taskID } = await client.setSettings({
		indexName,
		indexSettings: {
			indexLanguages: ['pl'],
			queryLanguages: ['pl'],
			ignorePlurals: ['pl'],
			searchableAttributes: ['title', 'description', 'tags', 'author', 'content'],
			customRanking: ['desc(pubDate)'],
		},
	});
	console.log(`Polish settings submitted as Algolia task ${taskID}; continuing without waiting for publication.`);

	console.log(`Indexed ${records.length} posts in Algolia index "${indexName}".`);
}
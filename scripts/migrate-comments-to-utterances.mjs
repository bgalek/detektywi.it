#!/usr/bin/env node
/**
 * Migrates exported WordPress comments (scripts/wp-comments.json) into GitHub Issues
 * compatible with utteranc.es (issue-term="pathname").
 *
 * Prerequisites:
 *   1. Push this repo to github.com/bgalek/detektywi.it
 *   2. Install the utterances GitHub App on the repo: https://github.com/apps/utterances
 *   3. Authenticate GitHub CLI: gh auth login
 *
 * Usage:
 *   node scripts/migrate-comments-to-utterances.mjs --dry-run
 *   node scripts/migrate-comments-to-utterances.mjs
 *   node scripts/migrate-comments-to-utterances.mjs --repo bgalek/detektywi.it --label komentarze
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COMMENTS_FILE = path.join(__dirname, 'wp-comments.json');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

function getFlag(name, fallback) {
	const idx = args.indexOf(name);
	if (idx !== -1 && args[idx + 1]) return args[idx + 1];
	return fallback;
}

const repo = getFlag('--repo', 'bgalek/detektywi.it');
const label = getFlag('--label', 'komentarze');

function gh(ghArgs, input) {
	return execFileSync('gh', ghArgs, {
		encoding: 'utf8',
		input,
		stdio: ['pipe', 'pipe', 'pipe'],
	}).trim();
}

function formatPolishDate(iso) {
	return new Date(iso).toLocaleString('pl-PL', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		timeZone: 'Europe/Warsaw',
	});
}

function formatCommentBody(comment, commentsById) {
	const authorDisplay = comment.authorUrl
		? `[${comment.authorName}](${comment.authorUrl})`
		: `**${comment.authorName}**`;

	const lines = [
		`<!-- wp-comment-id:${comment.id} -->`,
		`_${authorDisplay} napisał(a) ${formatPolishDate(comment.date)}:_`,
		'',
	];

	if (comment.parent && commentsById.has(comment.parent)) {
		const parent = commentsById.get(comment.parent);
		const snippet = parent.bodyMarkdown.split('\n')[0].slice(0, 120);
		lines.push(`> W odpowiedzi na komentarz **${parent.authorName}**: _${snippet}${snippet.length >= 120 ? '…' : ''}_`, '');
	}

	lines.push(comment.bodyMarkdown);
	return lines.join('\n');
}

function main() {
	if (!fs.existsSync(COMMENTS_FILE)) {
		console.error(`Missing ${COMMENTS_FILE}`);
		process.exit(1);
	}

	const comments = JSON.parse(fs.readFileSync(COMMENTS_FILE, 'utf8'));
	const commentsById = new Map(comments.map((c) => [c.id, c]));

	// Group comments by utterances pathname (e.g., "2024/07/o-typowanych-nilach/")
	const byPathname = new Map();
	for (const c of comments) {
		const list = byPathname.get(c.postPathname) ?? [];
		list.push(c);
		byPathname.set(c.postPathname, list);
	}

	console.log(`Target repo: ${repo} | label: ${label} | mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
	console.log(`Loaded ${comments.length} comments across ${byPathname.size} posts.\n`);

	if (!dryRun) {
		// Verify gh auth & ensure label exists
		gh(['auth', 'status']);
		gh([
			'label',
			'create',
			label,
			'--repo',
			repo,
			'--color',
			'EDEDED',
			'--description',
			'Komentarze do wpisów na blogu detektywi.it (utteranc.es)',
			'--force',
		]);
	}

	let existingIssues = [];
	if (!dryRun) {
		const json = gh([
			'issue',
			'list',
			'--repo',
			repo,
			'--state',
			'all',
			'--limit',
			'500',
			'--json',
			'number,title',
		]);
		existingIssues = JSON.parse(json || '[]');
	}

	const issueByTitle = new Map(existingIssues.map((i) => [i.title, i.number]));

	for (const [pathname, postComments] of byPathname.entries()) {
		const { postTitle, postUrl } = postComments[0];
		// Utterances with issue-term="pathname" uses location.pathname.substr(1)
		const issueTitle = pathname;
		let issueNumber = issueByTitle.get(issueTitle);

		if (dryRun) {
			console.log(`[DRY RUN] Issue "${issueTitle}" (${postTitle}) — ${postComments.length} comment(s)`);
			for (const c of postComments) {
				console.log(`  - #${c.id} by ${c.authorName} (${c.date})`);
			}
			continue;
		}

		if (!issueNumber) {
			const issueBody = [
				`# ${postTitle}`,
				'',
				postUrl,
				'',
				'_Komentarze do wpisu na blogu detektywi.it (zarchiwizowane z WordPressa dla utteranc.es)._',
			].join('\n');

			const createdUrl = gh(
				[
					'issue',
					'create',
					'--repo',
					repo,
					'--title',
					issueTitle,
					'--label',
					label,
					'--body-file',
					'-',
				],
				issueBody,
			);
			const match = createdUrl.match(/\/issues\/(\d+)$/);
			if (!match) {
				throw new Error(`Could not parse issue number from: ${createdUrl}`);
			}
			issueNumber = Number(match[1]);
			issueByTitle.set(issueTitle, issueNumber);
			console.log(`Created issue #${issueNumber} for "${issueTitle}"`);
		} else {
			console.log(`Using existing issue #${issueNumber} for "${issueTitle}"`);
		}

		// Fetch existing comments to keep migration idempotent
		const existingCommentsRaw = gh([
			'issue',
			'view',
			String(issueNumber),
			'--repo',
			repo,
			'--json',
			'comments',
		]);
		const existingComments = JSON.parse(existingCommentsRaw || '{}').comments ?? [];
		const migratedIds = new Set();
		for (const ec of existingComments) {
			const m = (ec.body || '').match(/<!--\s*wp-comment-id:(\d+)\s*-->/);
			if (m) migratedIds.add(Number(m[1]));
		}

		for (const comment of postComments) {
			if (migratedIds.has(comment.id)) {
				console.log(`  Skipping already migrated comment #${comment.id}`);
				continue;
			}
			const body = formatCommentBody(comment, commentsById);
			gh(['issue', 'comment', String(issueNumber), '--repo', repo, '--body-file', '-'], body);
			console.log(`  Added comment #${comment.id} by ${comment.authorName}`);
		}
	}

	console.log('\nDone.');
}

main();

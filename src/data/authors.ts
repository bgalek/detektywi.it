export interface Author {
	slug: string;
	name: string;
	bio: string;
	avatar?: string;
	link?: { label: string; href: string };
}

export const AUTHORS: Record<string, Author> = {
	admin: {
		slug: 'admin',
		name: 'Bartosz Gałek',
		bio: 'Tak jak Obelix nie potrzebował magicznego napoju do bycia silnym, tak Bartosz nie potrzebuje kawy do tego, aby tryskać energią na prawo i lewo i zarażać nią zespół, któremu przewodzi jako Team Leader w Allegro. Prywatnie, ogromny fan gier planszowych, zwolennik i współtwórca otwartego oprogramowania oraz ruchu DevOps.',
		avatar:
			'https://secure.gravatar.com/avatar/1b9ba0f995c50886f903f240bace88f50bf9315016cccacec855d92d90cd581e?s=48&d=mm&r=g',
		link: { label: 'GitHub', href: 'https://github.com/bgalek' },
	},
	't-fijalkowski': {
		slug: 't-fijalkowski',
		name: 'Tomek Fijałkowski',
		bio: 'Tomek ma ponad 15 lat doświadczenia w wytwarzaniu oprogramowania. Pełnił różne role: Software Engineer, Scrum Master, architekt, lider zespołu i menedżer. Choć sprawdza się w wielu obszarach, jego prawdziwą pasją pozostaje tworzenie oprogramowania — szczególnie software design i systemy rozproszone. Obecnie pracuje jako Software Engineer w firmie monday.com.',
		avatar:
			'https://secure.gravatar.com/avatar/bc7d7a11d3d0c9126b4814b1576676b251febb78667e4c3aac142296eb9f4dab?s=48&d=mm&r=g',
	},
	janiszt: {
		slug: 'janiszt',
		name: 'Tomasz Janiszewski',
		bio: 'Inżynier oprogramowania, entuzjasta systemów rozproszonych, Go, Linuksa oraz otwartego oprogramowania.',
		avatar:
			'https://secure.gravatar.com/avatar/eb2936f0fab3f780219176cb331f4501a7de9f1240d1e2b65bc66eddeaa05db5?s=48&d=mm&r=g',
		link: { label: 'Mastodon', href: 'https://101010.pl/@janisz' },
	},
};

export function getAuthorAvatar(author: Author, size = 48): string | undefined {
	if (!author.avatar) return undefined;
	if (size === 48) return author.avatar;
	return author.avatar.replace(/([?&])s=\d+/, `$1s=${size}`);
}

export function getAuthor(slug: string): Author {
	return (
		AUTHORS[slug] ?? {
			slug,
			name: slug,
			bio: '',
		}
	);
}

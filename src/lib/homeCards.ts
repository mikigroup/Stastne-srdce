export const HOME_CARD_PAGE = "uvod-karty";

export const HOME_CARD_POSITIONS = ["obedy", "darek", "tym", "novinky"] as const;

export type HomeCardPosition = (typeof HOME_CARD_POSITIONS)[number];
export type HomeCardTone = "red" | "gray" | "blue" | "yellow";

export type HomeCard = {
	position: HomeCardPosition;
	title: string;
	text: string;
	linkLabel: string;
	href: string;
	tone: HomeCardTone;
	toInfoKoutek: boolean;
};

export const HOME_CARDS: HomeCard[] = [
	{
		position: "obedy",
		title: "Naše obědy",
		text: "Pestrá nabídka, čerstvá příprava a rozvoz až k vám.",
		linkLabel: "Více o obědech",
		href: "/obedy",
		tone: "red",
		toInfoKoutek: false
	},
	{
		position: "darek",
		title: "Dárek, který se sní!",
		text: "Dárkové poukazy na obědy pro vaše blízké.",
		linkLabel: "Více informací",
		href: "#info-koutek",
		tone: "gray",
		toInfoKoutek: true
	},
	{
		position: "tym",
		title: "Poznejte náš tým",
		text: "Lidé, kteří každý den vaří, připravují a rozvážejí vaše obědy, konzultují a přednáší.",
		linkLabel: "Kdo jsme",
		href: "/kdo-jsme",
		tone: "blue",
		toInfoKoutek: false
	},
	{
		position: "novinky",
		title: "Co je u nás nového?",
		text: "Novinky, zajímavosti a dění ze Šťastného srdce.",
		linkLabel: "Dozvědět se více",
		href: "#info-koutek",
		tone: "yellow",
		toInfoKoutek: true
	}
];

type HomeCardRow = {
	position?: string | null;
	title?: string | null;
	text?: string | null;
};

function plainText(value: string | null | undefined): string {
	return (value ?? "")
		.replace(/<[^>]*>/g, " ")
		.replace(/&nbsp;/gi, " ")
		.replace(/\s+/g, " ")
		.trim();
}

export function resolveHomeCards(rows: Array<HomeCardRow | null> | null | undefined): HomeCard[] {
	return HOME_CARDS.map((card) => {
		const saved = rows?.find((row) => row?.position === card.position);
		const title = plainText(saved?.title);
		const body = plainText(saved?.text);
		return {
			...card,
			title: title || card.title,
			text: body || card.text
		};
	});
}

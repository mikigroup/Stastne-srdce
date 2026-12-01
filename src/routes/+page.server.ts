export const prerender = false;
export const trailingSlash = "always";
import type { PageServerLoad } from "./$types";
import { HOME_CARD_PAGE, resolveHomeCards, type HomeCard } from "$lib/homeCards";
import { readShortCache, writeShortCache } from "$lib/server/shortCache";
import { PUBLIC_TENANT } from "$env/static/public";

const HOME_POSITIONS = ["left", "center", "right"] as const;

type HomeText = {
	position: string | null;
	title: string | null;
	text: string | null;
	page?: string | null;
};

type HomePage = { texts: Array<HomeText | null>; cards: HomeCard[] };

export const load: PageServerLoad = async ({
	locals: { supabase }
}) => {
	const cacheKey = `home-texts:${PUBLIC_TENANT}`;
	const cached = readShortCache<HomePage>(cacheKey);
	if (cached) return cached;

	let texts: Array<HomeText | null> = HOME_POSITIONS.map(() => null);
	let cards = resolveHomeCards([]);

	try {
		const { data, error } = await supabase
			.from("texts")
			.select("position, title, text, page")
			.in("page", ["hlavni", HOME_CARD_PAGE])
			.eq("tenant_id", PUBLIC_TENANT);

		if (error) throw error;

		const rows = data || [];
		texts = HOME_POSITIONS.map(
			(position) => rows.find((text) => text.page === "hlavni" && text.position === position) ?? null
		);
		cards = resolveHomeCards(rows.filter((text) => text.page === HOME_CARD_PAGE));
	} catch (error) {
		console.error("Chyba při načítání textů:", error);
		return { texts, cards };
	}

	return writeShortCache(cacheKey, { texts, cards });
};

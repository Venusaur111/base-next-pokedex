
import {
    DetailedPokemonBase,
    PokemonListItem,
    PokemonPageResult,
    PokemonTypeSlot,
    PokemonWithWeaknesses,
} from "@/types/pokemon";
import { extractPokemonStats } from "@/services/sortService";

const POKEAPI_REVALIDATE_SECONDS = 86400;
const REQUEST_TIMEOUT_MS = 15000;
const CONCURRENCY_LIMIT = 12;
const MAX_RETRIES = 2;
const RETRY_BASE_DELAY_MS = 400;

export const INITIAL_POKEMON_URL =
    "https://pokeapi.co/api/v2/pokemon?limit=9&offset=0";

interface PokeApiListEntry {
    name: string;
    url: string;
}

interface PokeApiListResponse {
    next: string | null;
    results: PokeApiListEntry[];
}

interface PokeApiTypeResponse {
    pokemon: {
        pokemon: PokeApiListEntry;
    }[];
}

interface DamageRelationType {
    name: string;
}

interface TypeApiResponse {
    damage_relations: {
        double_damage_from: DamageRelationType[];
    };
}

function createPokeApiFetchOptions(): RequestInit {
    return {
        next: { revalidate: POKEAPI_REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    };
}

async function sleep(ms: number): Promise<void> {
    await new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

async function fetchWithRetry(url: string): Promise<Response> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            const response = await fetch(url, createPokeApiFetchOptions());

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return response;
        } catch (error) {
            lastError = error;

            if (attempt < MAX_RETRIES) {
                await sleep(RETRY_BASE_DELAY_MS * (attempt + 1));
            }
        }
    }

    throw lastError;
}

async function mapWithConcurrency<T, R>(
    items: T[],
    concurrency: number,
    worker: (item: T) => Promise<R>
): Promise<PromiseSettledResult<R>[]> {
    const results: PromiseSettledResult<R>[] = new Array(items.length);
    let currentIndex = 0;

    const runWorker = async () => {
        while (currentIndex < items.length) {
            const index = currentIndex++;

            try {
                const value = await worker(items[index]);
                results[index] = { status: "fulfilled", value };
            } catch (reason) {
                results[index] = { status: "rejected", reason };
            }
        }
    };

    const workers = Array.from(
        { length: Math.min(concurrency, items.length) },
        () => runWorker()
    );

    await Promise.all(workers);

    return results;
}

async function formatPokemonEntries(
    entries: PokeApiListEntry[]
): Promise<PokemonListItem[]> {
    const settledResults = await mapWithConcurrency(
        entries,
        CONCURRENCY_LIMIT,
        async (pokemon): Promise<PokemonListItem> => {
            const response = await fetchWithRetry(pokemon.url);
            const details: DetailedPokemonBase = await response.json();

            const formattedID = `#${String(details.id).padStart(3, "0")}`;

            const image =
                details.sprites.other?.["official-artwork"]?.front_default ??
                details.sprites.front_default ??
                "";

            const types = details.types.map(
                (entry: PokemonTypeSlot) => entry.type.name
            );

            const abilities = details.abilities.map(
                (entry) => entry.ability.name
            );

            const moves = details.moves.map(
                (entry) => entry.move.name
            );

            const stats = extractPokemonStats(details.stats);

            return {
                id: formattedID,
                name: details.name,
                image,
                types,
                abilities,
                moves,
                stats,
            };
        }
    );

    return settledResults
        .filter(
            (entry): entry is PromiseFulfilledResult<PokemonListItem> =>
                entry.status === "fulfilled"
        )
        .map((entry) => entry.value);
}

export async function getPokemonFromPokeAPI(
    cursor: string = INITIAL_POKEMON_URL
): Promise<PokemonPageResult> {
    const response = await fetchWithRetry(cursor);
    const data: PokeApiListResponse = await response.json();

    const pokemons = await formatPokemonEntries(data.results);

    return {
        pokemons,
        nextUrl: data.next,
    };
}

export async function getPokemonsByLimit(
    limit: number,
    offset: number = 0
): Promise<PokemonPageResult> {
    const url = `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`;

    return getPokemonFromPokeAPI(url);
}

/**
 * Fetch Pokemon entries associated with a type.
 * Includes alternative forms exposed by the PokeAPI Pokemon endpoint.
 */
export async function getPokemonsByType(
    type: string,
    limit: number,
    offset: number = 0
): Promise<PokemonPageResult> {
    const normalizedType = type.trim().toLowerCase();

    const response = await fetchWithRetry(
        `https://pokeapi.co/api/v2/type/${encodeURIComponent(normalizedType)}`
    );

    const data: PokeApiTypeResponse = await response.json();

    const uniqueEntries = Array.from(
        new Map(
            data.pokemon.map(({ pokemon }) => [pokemon.url, pokemon])
        ).values()
    );

    const paginatedEntries = uniqueEntries.slice(
        offset,
        offset + limit
    );

    const pokemons = await formatPokemonEntries(paginatedEntries);

    const hasMore = offset + limit < uniqueEntries.length;

    return {
        pokemons,
        nextUrl: hasMore ? "has-more" : null,
    };
}

async function fetchPokemonWeaknesses(
    typeUrls: string[]
): Promise<string[]> {
    const weaknessesSet = new Set<string>();

    for (const url of typeUrls) {
        const response = await fetchWithRetry(url);
        const data: TypeApiResponse = await response.json();

        data.damage_relations.double_damage_from.forEach(
            (type: DamageRelationType) => {
                weaknessesSet.add(type.name);
            }
        );
    }

    return Array.from(weaknessesSet);
}

export async function getDetailedPokemon(
    idOrName: string | number
): Promise<PokemonWithWeaknesses> {
    const response = await fetchWithRetry(
        `https://pokeapi.co/api/v2/pokemon/${idOrName}`
    );

    const data: DetailedPokemonBase = await response.json();

    const typeUrls = data.types.map(
        (entry: PokemonTypeSlot) => entry.type.url
    );

    const weaknesses = await fetchPokemonWeaknesses(typeUrls);

    return {
        ...data,
        weaknesses,
    };
}

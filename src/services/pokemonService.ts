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

export async function getPokemonFromPokeAPI(
    cursor: string = INITIAL_POKEMON_URL
): Promise<PokemonPageResult> {
    // Let fetchWithRetry errors propagate directly to HomeContent
    const response = await fetchWithRetry(cursor);
    const data: PokeApiListResponse = await response.json();
    const nextCursor = data.next;

    const settledResults = await mapWithConcurrency(
        data.results,
        CONCURRENCY_LIMIT,
        async (pokemon: PokeApiListEntry): Promise<PokemonListItem> => {
            const res = await fetchWithRetry(pokemon.url);
            const details: DetailedPokemonBase = await res.json();
            const formattedID = `#${String(details.id).padStart(3, "0")}`;
            const image =
                details.sprites.other?.["official-artwork"]?.front_default ??
                details.sprites.front_default ??
                "";
            const types = details.types.map((t: PokemonTypeSlot) => t.type.name);

            return {
                id: formattedID,
                name: details.name,
                image,
                types,
            };
        }
    );

    const pokemons = settledResults
        .filter(
            (entry): entry is PromiseFulfilledResult<PokemonListItem> =>
                entry.status === "fulfilled"
        )
        .map((entry) => entry.value);

    return {
        pokemons,
        nextUrl: nextCursor,
    };
}

export async function getPokemonsByLimit(
    limit: number,
    offset: number = 0
): Promise<PokemonPageResult> {
    const url = `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`;
    return await getPokemonFromPokeAPI(url);
}

async function fetchPokemonWeaknesses(typeUrls: string[]): Promise<string[]> {
    const weaknessesSet = new Set<string>();

    for (const url of typeUrls) {
        const response = await fetchWithRetry(url);
        const data: TypeApiResponse = await response.json();
        // double_damage_from lists types that deal 2x damage
        data.damage_relations.double_damage_from.forEach(
            (t: DamageRelationType) => {
                weaknessesSet.add(t.name);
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
    const typeUrls = data.types.map((t: PokemonTypeSlot) => t.type.url);
    const weaknesses = await fetchPokemonWeaknesses(typeUrls);

    return {
        ...data,
        weaknesses,
    };
}
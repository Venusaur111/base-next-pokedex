import {
    DetailedPokemonBase,
    PokemonListItem,
    PokemonPageResult,
    PokemonTypeSlot,
    PokemonWithWeaknesses,
} from "@/types/pokemon";

const POKEAPI_REVALIDATE_SECONDS = 86400;
const REQUEST_TIMEOUT_MS = 15000;
const CONCURRENCY_LIMIT = 12;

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
    // Let HTTP and network errors propagate to the caller so HomePage can display the error banner
    const response = await fetch(cursor, createPokeApiFetchOptions());
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PokeApiListResponse = await response.json();
    const nextCursor = data.next;

    const settledResults = await mapWithConcurrency(
        data.results,
        CONCURRENCY_LIMIT,
        async (pokemon: PokeApiListEntry): Promise<PokemonListItem> => {
            const res = await fetch(pokemon.url, createPokeApiFetchOptions());
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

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
        const response = await fetch(url, createPokeApiFetchOptions());
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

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
    const response = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${idOrName}`,
        createPokeApiFetchOptions()
    );
    if (!response.ok) {
        throw new Error(`Pokemon not found: ${idOrName}`);
    }

    const data: DetailedPokemonBase = await response.json();
    const typeUrls = data.types.map((t: PokemonTypeSlot) => t.type.url);
    const weaknesses = await fetchPokemonWeaknesses(typeUrls);

    return {
        ...data,
        weaknesses,
    };
}
import {
    DetailedPokemonBase,
    PokemonListItem,
    PokemonPageResult,
    PokemonTypeSlot,
    PokemonWithWeaknesses,
} from "@/types/pokemon";

const POKEAPI_CACHE_OPTIONS: RequestInit = {
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(8000),
};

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

export async function getPokemonFromPokeAPI(
    cursor: string = INITIAL_POKEMON_URL
): Promise<PokemonPageResult> {
    // Let HTTP and network errors propagate to the caller so HomePage can display the error banner
    const response = await fetch(cursor, POKEAPI_CACHE_OPTIONS);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PokeApiListResponse = await response.json();
    const nextCursor = data.next;

    const detailedPokemonPromises = data.results.map(
        async (pokemon: PokeApiListEntry): Promise<PokemonListItem> => {
            const res = await fetch(pokemon.url, POKEAPI_CACHE_OPTIONS);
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

    const settledResults = await Promise.allSettled(detailedPokemonPromises);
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
        const response = await fetch(url, POKEAPI_CACHE_OPTIONS);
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
        POKEAPI_CACHE_OPTIONS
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
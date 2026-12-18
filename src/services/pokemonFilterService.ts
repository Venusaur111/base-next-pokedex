
import { getPokemonsByLimit } from "@/services/pokemonService";
import {
    filterPokemons,
    FilterConfig,
} from "@/services/filterService";
import { PokemonListItem } from "@/types/pokemon";

const FETCH_BATCH_SIZE = 9;

export interface FilteredPokemonPage {
    pokemons: PokemonListItem[];
    scannedPokemons: PokemonListItem[];
    nextOffset: number;
    hasMore: boolean;
}

export async function getFilteredPokemonPage(
    limit: number,
    offset: number,
    filterConfig: FilterConfig,
    scopeEnd: number | null = null
): Promise<FilteredPokemonPage> {
    const matchingPokemons: PokemonListItem[] = [];
    const scannedPokemons: PokemonListItem[] = [];

    let scanOffset = offset;
    let hasMore = true;

    while (
        matchingPokemons.length < limit &&
        hasMore &&
        (scopeEnd === null || scanOffset < scopeEnd)
    ) {
        const remainingScope =
            scopeEnd === null
                ? FETCH_BATCH_SIZE
                : Math.min(FETCH_BATCH_SIZE, scopeEnd - scanOffset);

        if (remainingScope <= 0) {
            break;
        }

        const result = await getPokemonsByLimit(
            remainingScope,
            scanOffset
        );

        scannedPokemons.push(...result.pokemons);

        const filteredBatch = filterPokemons(
            result.pokemons,
            filterConfig
        );

        const remainingResults =
            limit - matchingPokemons.length;

        matchingPokemons.push(
            ...filteredBatch.slice(0, remainingResults)
        );

        scanOffset += remainingScope;

        hasMore =
            result.nextUrl !== null &&
            (scopeEnd === null || scanOffset < scopeEnd);
    }

    return {
        pokemons: matchingPokemons,
        scannedPokemons,
        nextOffset: scanOffset,
        hasMore,
    };
}

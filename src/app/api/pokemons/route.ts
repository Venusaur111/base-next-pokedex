
import { NextRequest, NextResponse } from "next/server";

import {
    getPokemonsByLimit,
    getPokemonsByType,
} from "@/services/pokemonService";

import {
    filterPokemons,
    resolveFilterConfig,
    FilterSearchParams,
} from "@/services/filterService";

import {
    resolveSortConfig,
    sortPokemons,
} from "@/services/sortService";

const DEFAULT_LIMIT = 9;
const MAX_LIMIT = 30;

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;

        const params = Object.fromEntries(
            searchParams.entries()
        ) as FilterSearchParams;

        const limit = Math.min(
            Math.max(Number(searchParams.get("limit")) || DEFAULT_LIMIT, 1),
            MAX_LIMIT
        );

        const offset = Math.max(
            Number(searchParams.get("offset")) || 0,
            0
        );

        const scopeEndValue = Number(searchParams.get("scopeEnd"));
        const scopeEnd = Number.isFinite(scopeEndValue) && scopeEndValue > 0
            ? scopeEndValue
            : null;

        const filterConfig = resolveFilterConfig(params);
        const sortConfig = resolveSortConfig(
            searchParams.get("sort") ?? undefined,
            searchParams.get("order") ?? undefined
        );

        const result = filterConfig.type
            ? await getPokemonsByType(
                filterConfig.type,
                limit,
                offset
            )
            : await getPokemonsByLimit(limit, offset);

        const filteredPokemons = filterPokemons(
            result.pokemons,
            filterConfig
        );

        const sortedPokemons = sortPokemons(
            filteredPokemons,
            sortConfig
        );

        const nextOffset = offset + limit;

        const hasMore =
            result.nextUrl !== null &&
            (scopeEnd === null || nextOffset < scopeEnd);

        let nextPageUrl: string | null = null;

        if (hasMore) {
            const nextParams = new URLSearchParams(
                searchParams.toString()
            );

            nextParams.set("limit", String(limit));
            nextParams.set("offset", String(nextOffset));

            nextPageUrl = `/api/pokemons?${nextParams.toString()}`;
        }

        return NextResponse.json({
            pokemons: sortedPokemons,
            nextPageUrl,
        });
    } catch (error) {
        console.error("Pokemon API route failed:", error);

        return NextResponse.json(
            { message: "Unable to load Pokemon." },
            { status: 500 }
        );
    }
}

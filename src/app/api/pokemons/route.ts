
import { NextRequest, NextResponse } from "next/server";

import {
    resolveFilterConfig,
    FilterSearchParams,
    extractFilterOptions,
} from "@/services/filterService";

import {
    resolveSortConfig,
    sortPokemons,
} from "@/services/sortService";

import {
    getFilteredPokemonPage,
} from "@/services/pokemonFilterService";

const DEFAULT_LIMIT = 9;
const MAX_LIMIT = 30;

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;

        const params = Object.fromEntries(
            searchParams.entries()
        ) as FilterSearchParams;

        const limit = Math.min(
            Math.max(
                Number(searchParams.get("limit")) || DEFAULT_LIMIT,
                1
            ),
            MAX_LIMIT
        );

        const offset = Math.max(
            Number(searchParams.get("offset")) || 0,
            0
        );

        const rawScopeEnd = searchParams.get("scopeEnd");
        const parsedScopeEnd = rawScopeEnd
            ? Number(rawScopeEnd)
            : NaN;

        const scopeEnd =
            Number.isFinite(parsedScopeEnd) &&
            parsedScopeEnd > offset
                ? parsedScopeEnd
                : null;

        const filterConfig = resolveFilterConfig(params);

        const sortConfig = resolveSortConfig(
            searchParams.get("sort") ?? undefined,
            searchParams.get("order") ?? undefined
        );

        const result = await getFilteredPokemonPage(
            limit,
            offset,
            filterConfig,
            scopeEnd
        );

        const sortedPokemons = sortPokemons(
            result.pokemons,
            sortConfig
        );

        let nextPageUrl: string | null = null;

        if (result.hasMore) {
            const nextParams = new URLSearchParams(
                searchParams.toString()
            );

            nextParams.set("limit", String(limit));
            nextParams.set("offset", String(result.nextOffset));

            nextPageUrl =
                `/api/pokemons?${nextParams.toString()}`;
        }

        return NextResponse.json({
            pokemons: sortedPokemons,
            nextPageUrl,
            nextOffset: result.nextOffset,
            hasMore: result.hasMore,
            filterOptions: extractFilterOptions(
                result.scannedPokemons
            ),
        });
    } catch (error) {
        console.error("Pokemon API route failed:", error);

        return NextResponse.json(
            { message: "Unable to load Pokemon." },
            { status: 500 }
        );
    }
}

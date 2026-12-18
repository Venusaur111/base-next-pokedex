
import { Suspense } from "react";

import Navbar, {
    GenerationOption,
    NavbarProps,
} from "@/app/components/Navbar";

import PokemonGrid, {
    PokemonGridProps,
} from "@/app/components/PokemonGrid";

import ErrorBanner, {
    ErrorBannerProps,
} from "@/app/components/ErrorBanner";

import SortBar, {
    SortBarProps,
} from "@/app/components/SortBar";

import FilterBar, {
    FilterBarProps,
} from "@/app/components/FilterBar";

import { getErrorCatalog } from "@/services/errorService";

import {
    resolveSortConfig,
    sortPokemons,
} from "@/services/sortService";

import {
    extractFilterOptions,
    resolveFilterConfig,
    FilterSearchParams,
} from "@/services/filterService";

import {
    getFilteredPokemonPage,
} from "@/services/pokemonFilterService";

const DEFAULT_LIMIT = 9;

const GENERATIONS: GenerationOption[] = [
    { name: "GEN 1", limit: 151, offset: 0 },
    { name: "GEN 2", limit: 100, offset: 151 },
    { name: "GEN 3", limit: 135, offset: 251 },
    { name: "GEN 4", limit: 107, offset: 386 },
    { name: "GEN 5", limit: 156, offset: 493 },
    { name: "GEN 6", limit: 72, offset: 649 },
    { name: "GEN 7", limit: 88, offset: 721 },
    { name: "GEN 8", limit: 96, offset: 809 },
    { name: "GEN 9", limit: 120, offset: 905 },
];

type HomeSearchParams = FilterSearchParams & {
    limit?: string;
    offset?: string;
    sort?: string;
    order?: string;
    scopeEnd?: string;
};

interface HomePageProps {
    searchParams: Promise<HomeSearchParams>;
}

async function HomeContent({ searchParams }: HomePageProps) {
    const params = await searchParams;

    const searchQuery = params.q?.trim() ?? "";
    const filterConfig = resolveFilterConfig(params);

    const sortConfig = resolveSortConfig(
        params.sort,
        params.order
    );

    const requestedLimit = Math.max(
        Number(params.limit) || DEFAULT_LIMIT,
        1
    );

    const offset = Math.max(
        Number(params.offset) || 0,
        0
    );

    const isGenerationView = requestedLimit > DEFAULT_LIMIT;

    const requestedScopeEnd = Number(params.scopeEnd);

    const scopeEnd =
        Number.isFinite(requestedScopeEnd) &&
        requestedScopeEnd > offset
            ? requestedScopeEnd
            : isGenerationView
                ? offset + requestedLimit
                : null;

    const errorCatalog = await getErrorCatalog();

    let errorMessage: string | null = null;

    let result = {
        pokemons: [] as Awaited<
            ReturnType<typeof getFilteredPokemonPage>
        >["pokemons"],
        scannedPokemons: [] as Awaited<
            ReturnType<typeof getFilteredPokemonPage>
        >["scannedPokemons"],
        nextOffset: offset,
        hasMore: false,
    };

    try {
        result = await getFilteredPokemonPage(
            DEFAULT_LIMIT,
            offset,
            filterConfig,
            scopeEnd
        );

        if (result.pokemons.length === 0) {
            errorMessage = isGenerationView
                ? errorCatalog.generationFailed
                : errorCatalog.emptySearch;
        }
    } catch (error) {
        console.error("HomeContent fetch failed:", error);

        errorMessage = isGenerationView
            ? errorCatalog.generationFailed
            : errorCatalog.fetchFailed;
    }

    const filterOptions = extractFilterOptions(
        result.scannedPokemons
    );

    const sortedPokemons = sortPokemons(
        result.pokemons,
        sortConfig
    );

    let nextPageUrl: string | null = null;

    if (result.hasMore) {
        const nextParams = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== "") {
                nextParams.set(key, value);
            }
        });

        nextParams.set("limit", String(DEFAULT_LIMIT));
        nextParams.set("offset", String(result.nextOffset));

        if (scopeEnd !== null) {
            nextParams.set("scopeEnd", String(scopeEnd));
        }

        nextPageUrl = `/api/pokemons?${nextParams.toString()}`;
    }

    const propsForNavbar: NavbarProps = {
        searchQuery,
        generations: GENERATIONS,
    };

    const propsForErrorBanner: ErrorBannerProps = {
        message: errorMessage,
    };

    const propsForSortBar: SortBarProps = {
        currentSort: sortConfig.field,
        currentOrder: sortConfig.order,
        searchQuery,
        currentFilter: filterConfig,
        limit: requestedLimit,
        offset,
    };

    const propsForFilterBar: FilterBarProps = {
        options: filterOptions,
        currentFilter: filterConfig,
        currentSort: sortConfig.field,
        currentOrder: sortConfig.order,
        limit: requestedLimit,
        offset,
    };

    const propsForPokemonGrid: PokemonGridProps = {
        pokemons: sortedPokemons,
        emptySearchMessage: errorCatalog.emptySearch,
        nextPageUrl,
    };

    return (
        <div className="min-h-screen bg-slate-900 p-6 pt-24 flex items-center justify-center">
            <Navbar {...propsForNavbar} />
            <main className="flex-1 min-h-0 overflow-hidden px-6 pt-24 pb-6">


                <div className="h-full min-h-0 flex flex-col items-center w-full">
                    <ErrorBanner {...propsForErrorBanner} />

                    <SortBar {...propsForSortBar} />

                    <FilterBar key={JSON.stringify(filterConfig.stats)} {...propsForFilterBar} />

                    <PokemonGrid {...propsForPokemonGrid} />
                </div>
            </main>
        </div>
    );
}

export default function HomePage({ searchParams }: HomePageProps) {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-slate-900 p-6 pt-24 flex items-center justify-center text-white">
                    Loading...
                </div>
            }
        >
            <HomeContent searchParams={searchParams} />
        </Suspense>
    );
}

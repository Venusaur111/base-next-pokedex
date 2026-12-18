import { Suspense } from "react";
import Navbar, { GenerationOption, NavbarProps } from "@/app/components/Navbar";
import PokemonGrid, { PokemonGridProps } from "@/app/components/PokemonGrid";
import ErrorBanner, { ErrorBannerProps } from "@/app/components/ErrorBanner";
import SortBar, { SortBarProps } from "@/app/components/SortBar";
import { getPokemonsByLimit } from "@/services/pokemonService";
import { getErrorCatalog } from "@/services/errorService";
import { resolveSortConfig, sortPokemons } from "@/services/sortService";

const DEFAULT_LIMIT = 9;
const DEFAULT_OFFSET = 0;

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

interface HomePageProps {
    searchParams: Promise<{
        q?: string;
        limit?: string;
        offset?: string;
        sort?: string;
        order?: string;
    }>;
}

async function HomeContent({ searchParams }: HomePageProps) {
    const params = await searchParams;
    const searchQuery = params.q?.trim() ?? "";
    const isGenerationView =
        params.limit !== undefined || params.offset !== undefined;
    const limit = Number(params.limit) || DEFAULT_LIMIT;
    const offset = Number(params.offset) || DEFAULT_OFFSET;

    const errorCatalog = await getErrorCatalog();

    let errorMessage: string | null = null;
    let result = {
        pokemons: [] as Awaited<ReturnType<typeof getPokemonsByLimit>>["pokemons"],
        nextUrl: null as string | null,
    };

    try {
        result = await getPokemonsByLimit(limit, offset);
        if (result.pokemons.length === 0) {
            errorMessage = isGenerationView
                ? errorCatalog.generationFailed
                : errorCatalog.fetchFailed;
        }
    } catch (error) {
        // Keep server-side diagnostics visible while rendering the centralized banner
        console.error("HomeContent fetch failed:", error);
        errorMessage = isGenerationView
            ? errorCatalog.generationFailed
            : errorCatalog.fetchFailed;
    }

    const filteredPokemons = result.pokemons.filter((pokemon) => {
        const searchableString =
            `${pokemon.id} ${pokemon.name} ${pokemon.types.join(" ")}`.toLowerCase();
        return searchableString.includes(searchQuery.toLowerCase());
    });

    const sortConfig = resolveSortConfig(params.sort, params.order);
    const sortedPokemons = sortPokemons(filteredPokemons, sortConfig);

    const loadMoreHref =
        !searchQuery && result.nextUrl
            ? `/?limit=${limit + DEFAULT_LIMIT}&offset=${offset}`
            : null;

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
        limit,
        offset,
    };

    const propsForPokemonGrid: PokemonGridProps = {
        pokemons: sortedPokemons,
        emptySearchMessage: errorCatalog.emptySearch,
        loadMoreHref,
    };

    return (
        <div className="min-h-screen bg-slate-900 p-6 pt-24 flex items-center justify-center">
            <Navbar {...propsForNavbar} />

            <div className="flex flex-col items-center w-full">
                <ErrorBanner {...propsForErrorBanner} />
                <SortBar {...propsForSortBar} />
                <PokemonGrid {...propsForPokemonGrid} />
            </div>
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
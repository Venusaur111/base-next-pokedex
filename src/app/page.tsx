
import { Suspense } from "react";
import Navbar, { GenerationOption, NavbarProps } from "@/app/components/Navbar";
import PokemonGrid, { PokemonGridProps } from "@/app/components/PokemonGrid";
import ErrorBanner, { ErrorBannerProps } from "@/app/components/ErrorBanner";
import { getPokemonsByLimit } from "@/services/pokemonService";
import { getErrorCatalog } from "@/services/errorService";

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
};

interface HomePageProps {
    searchParams: Promise<{
        q?: string;
        limit?: string;
        offset?: string;
    }>;
}

async function HomeContent({ searchParams }: HomePageProps) {
    const params = await searchParams;

    const searchQuery = params.q?.trim() ?? "";
    const filterConfig = resolveFilterConfig(params);

    const sortConfig = resolveSortConfig(
        params.sort,
        params.order
    );

    const requestedLimit = Number(params.limit) || DEFAULT_LIMIT;
    const offset = Math.max(Number(params.offset) || 0, 0);

    const isGenerationView = requestedLimit > DEFAULT_LIMIT;

    const scopeEnd = isGenerationView
        ? offset + requestedLimit
        : null;

    const errorCatalog = await getErrorCatalog();

    let errorMessage: string | null = null;
    let result = { pokemons: [] as Awaited<ReturnType<typeof getPokemonsByLimit>>["pokemons"], nextUrl: null as string | null };

    try {
        if (filterConfig.type) {
            result = await getPokemonsByType(
                filterConfig.type,
                DEFAULT_LIMIT,
                offset
            );
        } else {
            result = await getPokemonsByLimit(
                DEFAULT_LIMIT,
                offset
            );
        }

        if (result.pokemons.length === 0) {
            errorMessage = isGenerationView
                ? errorCatalog.generationFailed
                : errorCatalog.fetchFailed;
        }
    } catch (error) {
        console.error("HomeContent fetch failed:", error);

        errorMessage = isGenerationView
            ? errorCatalog.generationFailed
            : errorCatalog.fetchFailed;
    }

    const filterOptions = extractFilterOptions(result.pokemons);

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

    const propsForPokemonGrid: PokemonGridProps = {
        pokemons: filteredPokemons,
        emptySearchMessage: errorCatalog.emptySearch,
        nextPageUrl,
    };

    return (
        <div className="min-h-screen bg-slate-900 p-6 pt-24 flex items-center justify-center">
            <Navbar {...propsForNavbar} />

            <div className="flex flex-col items-center w-full">
                <ErrorBanner {...propsForErrorBanner} />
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

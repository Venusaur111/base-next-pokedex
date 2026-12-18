import Navbar, { GenerationOption, NavbarProps } from "@/app/components/Navbar";
import PokemonGrid, { PokemonGridProps } from "@/app/components/PokemonGrid";
import ErrorBanner, { ErrorBannerProps } from "@/app/components/ErrorBanner";
import { getPokemonsByLimit } from "@/services/pokemonService";
import { getErrorCatalog } from "@/services/errorService";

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
    }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
    const params = await searchParams;
    const searchQuery = params.q?.trim() ?? "";
    const isGenerationView = params.limit !== undefined || params.offset !== undefined;
    const limit = Number(params.limit) || DEFAULT_LIMIT;
    const offset = Number(params.offset) || DEFAULT_OFFSET;

    const errorCatalog = await getErrorCatalog();
    const result = await getPokemonsByLimit(limit, offset);

    const errorMessage =
        result.pokemons.length === 0
            ? isGenerationView
                ? errorCatalog.generationFailed
                : errorCatalog.fetchFailed
            : null;

    const filteredPokemons = result.pokemons.filter((pokemon) => {
        const searchableString =
            `${pokemon.id} ${pokemon.name} ${pokemon.types.join(" ")}`.toLowerCase();
        return searchableString.includes(searchQuery.toLowerCase());
    });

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
        loadMoreHref,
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
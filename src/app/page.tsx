"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar, { GenerationOption, NavbarProps } from "@/app/components/Navbar";
import PokemonGrid, { PokemonGridProps } from "@/app/components/PokemonGrid";
import ErrorBanner, { ErrorBannerProps } from "@/app/components/ErrorBanner";
import {
    getPokemonFromPokeAPI,
    getPokemonsByLimit,
    INITIAL_POKEMON_URL,
} from "@/services/pokemonService";
import { PokemonListItem } from "@/types/pokemon";

interface ErrorCatalog {
    fetchFailed: string;
    generationFailed: string;
    emptySearch: string;
}

const DEFAULT_ERRORS: ErrorCatalog = {
    fetchFailed: "Unable to load Pokemon data from PokeAPI.",
    generationFailed: "Unable to load the selected generation.",
    emptySearch: "No Pokemon matches your search.",
};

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

export default function HomePage() {
    const [pokemons, setPokemons] = useState<PokemonListItem[]>([]);
    const [nextUrl, setNextUrl] = useState<string | null>(INITIAL_POKEMON_URL);
    const [loading, setLoading] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [errorCatalog, setErrorCatalog] = useState<ErrorCatalog>(DEFAULT_ERRORS);

    const fetchPage = useCallback(
        async (url: string, fallbackError: string, append: boolean) => {
            setLoading(true);
            setErrorMessage(null);

            try {
                const result = await getPokemonFromPokeAPI(url);
                if (result.pokemons.length === 0 && !result.nextUrl) {
                    setErrorMessage(fallbackError);
                }

                setPokemons((prevPokemons) => {
                    if (!append) {
                        return result.pokemons;
                    }
                    const existingIds = new Set(prevPokemons.map((p) => p.id));
                    const uniqueNewPokemons = result.pokemons.filter(
                        (p) => !existingIds.has(p.id)
                    );
                    return [...prevPokemons, ...uniqueNewPokemons];
                });
                setNextUrl(append ? result.nextUrl : null);
            } catch {
                setErrorMessage(fallbackError);
            } finally {
                setLoading(false);
            }
        },
        []
    );

    useEffect(() => {
        let active = true;

        // Load error catalog and initial page asynchronously outside sync effect body
        const init = async () => {
            let catalog = DEFAULT_ERRORS;
            try {
                const response = await fetch("/errors.json");
                if (response.ok) {
                    const data = (await response.json()) as Partial<ErrorCatalog>;
                    catalog = { ...DEFAULT_ERRORS, ...data };
                    if (active) {
                        setErrorCatalog(catalog);
                    }
                }
            } catch {
                // Keep default fallback catalog
            }

            if (active) {
                await fetchPage(INITIAL_POKEMON_URL, catalog.fetchFailed, true);
            }
        };

        void init();

        return () => {
            active = false;
        };
    }, [fetchPage]);

    const loadMorePokemons = useCallback(async () => {
        if (!nextUrl || loading) return;
        await fetchPage(nextUrl, errorCatalog.fetchFailed, true);
    }, [nextUrl, loading, fetchPage, errorCatalog.fetchFailed]);

    const handleSelectGeneration = async (limit: number, offset: number) => {
        setSearchQuery("");
        setPokemons([]);
        const url = `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`;
        await fetchPage(url, errorCatalog.generationFailed, false);
        void getPokemonsByLimit;
    };

    const filteredPokemons = pokemons.filter((pokemon) => {
        const searchableString =
            `${pokemon.id} ${pokemon.name} ${pokemon.types.join(" ")}`.toLowerCase();
        return searchableString.includes(searchQuery.toLowerCase());
    });

    const propsForNavbar: NavbarProps = {
        searchQuery,
        generations: GENERATIONS,
        onSearchChange: setSearchQuery,
        onSelectGeneration: handleSelectGeneration,
    };

    const propsForErrorBanner: ErrorBannerProps = {
        message: errorMessage,
    };

    const propsForPokemonGrid: PokemonGridProps = {
        pokemons: filteredPokemons,
        loading,
        hasNextUrl: Boolean(nextUrl),
        searchQuery,
        emptySearchMessage: errorCatalog.emptySearch,
        onLoadMore: () => {
            void loadMorePokemons();
        },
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
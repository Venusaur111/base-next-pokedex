
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { PokemonListItem } from "@/types/pokemon";
import { getTypeColor } from "@/types/getTypeColor";

export interface PokemonGridProps {
    pokemons: PokemonListItem[];
    emptySearchMessage: string;
    nextPageUrl: string | null;
}

interface PokemonApiResponse {
    pokemons: PokemonListItem[];
    nextPageUrl: string | null;
}

export default function PokemonGrid({
                                        pokemons: initialPokemons,
                                        emptySearchMessage,
                                        nextPageUrl: initialNextPageUrl,
                                    }: PokemonGridProps) {
    const [pokemons, setPokemons] = useState(initialPokemons);
    const [nextPageUrl, setNextPageUrl] = useState(initialNextPageUrl);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);
    const loadingRef = useRef(false);

    const loadNextPage = useCallback(async () => {
        if (!nextPageUrl || loadingRef.current) {
            return;
        }

        loadingRef.current = true;
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(nextPageUrl);

            if (!response.ok) {
                throw new Error("Failed to load the next Pokemon batch.");
            }

            const data: PokemonApiResponse = await response.json();

            setPokemons((previous) => {
                const existingKeys = new Set(
                    previous.map((pokemon) => `${pokemon.id}-${pokemon.name}`)
                );

                const newPokemons = data.pokemons.filter(
                    (pokemon) =>
                        !existingKeys.has(`${pokemon.id}-${pokemon.name}`)
                );

                return [...previous, ...newPokemons];
            });

            setNextPageUrl(data.nextPageUrl);
        } catch (loadError) {
            console.error("Infinite scroll failed:", loadError);
            setError("Unable to load more Pokemon.");
        } finally {
            loadingRef.current = false;
            setIsLoading(false);
        }
    }, [nextPageUrl]);

    useEffect(() => {
        const sentinel = sentinelRef.current;
        const container = containerRef.current;

        if (!sentinel || !container || !nextPageUrl) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    void loadNextPage();
                }
            },
            {
                root: container,
                rootMargin: "250px",
                threshold: 0,
            }
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [loadNextPage, nextPageUrl]);

    return (
        <div
            ref={containerRef}
            className="w-full max-w-6xl h-[85vh] overflow-y-auto p-8 text-center bg-black/30 rounded-2xl shadow-2xl"
        >
            <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4">
                {pokemons.map((pokemon) => (
                    <div
                        key={`${pokemon.id}-${pokemon.name}`}
                        className="border rounded p-4 text-center shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white"
                    >
                        <p className="font-bold text-lg text-slate-800">
                            {pokemon.id}
                        </p>

                        {pokemon.image && (
                            <img
                                src={pokemon.image}
                                alt={pokemon.name}
                                loading="lazy"
                                className="mx-auto w-24 h-24 object-contain"
                            />
                        )}

                        <h2 className="capitalize font-bold text-slate-900">
                            {pokemon.name}
                        </h2>

                        <div className="flex justify-center gap-2 mt-2">
                            {pokemon.types.map((type) => (
                                <span
                                    key={type}
                                    className={`${getTypeColor(type)} rounded px-2 py-1 text-xs font-semibold text-white`}
                                >
                                    {type}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {pokemons.length === 0 && (
                <p className="text-white my-4">
                    {emptySearchMessage}
                </p>
            )}

            <div
                ref={sentinelRef}
                className="h-4 w-full"
                aria-hidden="true"
            />

            {isLoading && (
                <p className="text-white my-4">
                    Loading more Pokemon...
                </p>
            )}

            {error && (
                <div className="my-4 text-red-300">
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={() => void loadNextPage()}
                        className="mt-2 px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white"
                    >
                        Retry
                    </button>
                </div>
            )}

            {!nextPageUrl && pokemons.length > 0 && (
                <p className="text-slate-400 my-4">
                    No more Pokemon to load.
                </p>
            )}
        </div>
    );
}

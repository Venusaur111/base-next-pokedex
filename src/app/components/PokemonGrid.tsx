
"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { PokemonListItem } from "@/types/pokemon";
import { getTypeColor } from "@/types/getTypeColor";
import PokemonDetails from "@/app/components/pokemon-details/PokemonDetails";

export interface PokemonGridProps {
    pokemons: PokemonListItem[];
    emptySearchMessage: string;
    nextPageUrl: string | null;
}

interface PokemonApiResponse {
    pokemons: PokemonListItem[];
    nextPageUrl: string | null;
}

function getPokemonIdentifier(pokemon: PokemonListItem): string {
    // Strip leading "#" and zeros so PokeAPI detail lookups stay consistent
    return pokemon.id.replace("#", "").replace(/^0+/, "") || pokemon.name;
}

export default function PokemonGrid({
                                        pokemons: initialPokemons,
                                        emptySearchMessage,
                                        nextPageUrl: initialNextPageUrl,
                                    }: PokemonGridProps) {
    const [pokemons, setPokemons] = useState(initialPokemons);
    const [nextPageUrl, setNextPageUrl] = useState(initialNextPageUrl);
    const [selectedPokemon, setSelectedPokemon] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);
    const loadingRef = useRef(false);

    const handleTogglePokemon = (identifier: string) => {
        setSelectedPokemon((current) =>
            current === identifier ? null : identifier
        );
    };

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
        <div className="flex w-full max-w-6xl flex-col items-start gap-4 lg:flex-row">
            <div
                ref={containerRef}
                className={`${
                    selectedPokemon ? "hidden lg:block lg:w-1/2" : "w-full"
                } h-[85vh] overflow-y-auto rounded-2xl bg-black/30 p-8 text-center shadow-2xl scrollbar-none`}
            >
                <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
                    {pokemons.map((pokemon) => {
                        const identifier = getPokemonIdentifier(pokemon);
                        const isSelected = selectedPokemon === identifier;

                        return (
                            <button
                                key={`${pokemon.id}-${pokemon.name}`}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => handleTogglePokemon(identifier)}
                                className={`group relative cursor-pointer rounded border bg-white p-4 text-center shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:ring-2 hover:ring-amber-400 ${
                                    isSelected
                                        ? "ring-2 ring-red-600"
                                        : "border-slate-200"
                                }`}
                            >
                                {/* Pokedex hover bubble */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-2 left-2 z-20 origin-left scale-75 opacity-0 transition-[transform,opacity] duration-150 ease-out group-hover:scale-100 group-hover:opacity-100"
                                >
                                    <div className="flex h-10 w-10 items-center overflow-hidden rounded-full border border-sky-400 bg-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.5)] transition-[width,border-radius] delay-150 duration-300 ease-out group-hover:w-36 group-hover:rounded-xl">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center">
                                            <Image
                                                src="/Pok%C3%A9dex%20r%C3%A9tro%20illumin%C3%A9%20en%20pixel%20art.png"
                                                alt=""
                                                width={30}
                                                height={30}
                                                className="object-contain"
                                            />
                                        </div>

                                        <span className="whitespace-nowrap pr-3 text-xs font-semibold text-sky-300 opacity-0 transition-opacity delay-300 duration-200 group-hover:opacity-100">
                                            Display more
                                        </span>
                                    </div>
                                </div>

                                <p className="text-lg font-bold text-slate-800">
                                    {pokemon.id}
                                </p>

                                {pokemon.image && (
                                    <img
                                        src={pokemon.image}
                                        alt={pokemon.name}
                                        loading="lazy"
                                        className="mx-auto h-24 w-24 object-contain"
                                    />
                                )}

                                <h2 className="font-bold capitalize text-slate-900">
                                    {pokemon.name}
                                </h2>

                                <div className="mt-2 flex justify-center gap-2">
                                    {pokemon.types.map((type) => (
                                        <span
                                            key={type}
                                            className={`${getTypeColor(type)} rounded px-2 py-1 text-xs font-semibold text-white`}
                                        >
                                            {type}
                                        </span>
                                    ))}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {pokemons.length === 0 && (
                    <p className="my-4 text-white">
                        {emptySearchMessage}
                    </p>
                )}

                <div
                    ref={sentinelRef}
                    className="h-4 w-full"
                    aria-hidden="true"
                />

                {isLoading && (
                    <p className="my-4 text-white">
                        Loading more Pokemon...
                    </p>
                )}

                {error && (
                    <div className="my-4 text-red-300">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => void loadNextPage()}
                            className="mt-2 rounded bg-slate-700 px-3 py-1 text-white hover:bg-slate-600"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {!nextPageUrl && pokemons.length > 0 && (
                    <p className="my-4 text-slate-400">
                        No more Pokemon to load.
                    </p>
                )}
            </div>

            {selectedPokemon && (
                <PokemonDetails
                    pokemonIdOrName={selectedPokemon}
                    onClose={() => setSelectedPokemon(null)}
                />
            )}
        </div>
    );
}

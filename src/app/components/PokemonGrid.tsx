import Link from "next/link";
import { PokemonListItem } from "@/types/pokemon";
import { getTypeColor } from "@/types/getTypeColor";

export interface PokemonGridProps {
    pokemons: PokemonListItem[];
    emptySearchMessage: string;
    loadMoreHref: string | null;
}

export default function PokemonGrid({
                                        pokemons,
                                        emptySearchMessage,
                                        loadMoreHref,
                                    }: PokemonGridProps) {
    return (
        <div className="w-full max-w-6xl h-[85vh] overflow-y-auto p-8 text-center bg-black/30 rounded-2xl shadow-2xl">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4">
                {pokemons.map((pokemon) => (
                    <div
                        key={pokemon.id}
                        className="border rounded p-4 text-center shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white"
                    >
                        <p className="font-bold text-lg text-slate-800">{pokemon.id}</p>
                        {pokemon.image && (
                            <img
                                src={pokemon.image}
                                alt={pokemon.name}
                                className="mx-auto w-24 h-24 object-contain"
                            />
                        )}
                        <h2 className="capitalize font-bold text-slate-900">
                            {pokemon.name}
                        </h2>
                        <div className="flex justify-center gap-2 mt-2">
                            {pokemon.types.map((t) => (
                                <span
                                    key={t}
                                    className={`${getTypeColor(
                                        t
                                    )} rounded px-2 py-1 text-xs font-semibold text-white`}
                                >
                  {t}
                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {pokemons.length === 0 && (
                <p className="text-white my-4">{emptySearchMessage}</p>
            )}

            {loadMoreHref && (
                <div className="text-center my-4">
                    <Link
                        href={loadMoreHref}
                        className="inline-block bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors duration-300 cursor-pointer"
                    >
                        Load More
                    </Link>
                </div>
            )}
        </div>
    );
}
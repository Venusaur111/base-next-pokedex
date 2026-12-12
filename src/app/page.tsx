"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getPokemonFromPokeAPI,
  getPokemonsByLimit,
  INITIAL_POKEMON_URL,
} from "@/services/pokemonService";
import { PokemonListItem } from "@/types/pokemon";

const GENERATIONS = [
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

function getTypeColor(type: string): string {
  switch (type) {
    case "normal":
      return "bg-gray-400";
    case "fire":
      return "bg-red-500";
    case "water":
      return "bg-blue-500";
    case "electric":
      return "bg-yellow-500";
    case "grass":
      return "bg-green-500";
    case "ice":
      return "bg-blue-300";
    case "fighting":
      return "bg-red-700";
    case "poison":
      return "bg-purple-500";
    case "ground":
      return "bg-yellow-700";
    case "flying":
      return "bg-indigo-300";
    case "psychic":
      return "bg-pink-500";
    case "bug":
      return "bg-green-700";
    case "rock":
      return "bg-gray-600";
    case "ghost":
      return "bg-indigo-700";
    case "dragon":
      return "bg-purple-700";
    case "dark":
      return "bg-gray-800";
    case "steel":
      return "bg-gray-500";
    case "fairy":
      return "bg-pink-300";
    default:
      return "bg-gray-200";
  }
}

export default function HomePage() {
  const [pokemons, setPokemons] = useState<PokemonListItem[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(INITIAL_POKEMON_URL);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const loadMorePokemons = useCallback(
      async (url: string | null = nextUrl) => {
        if (!url || loading) return;

        setLoading(true);
        const result = await getPokemonFromPokeAPI(url);

        setPokemons((prevPokemons) => {
          const existingIds = new Set(prevPokemons.map((p) => p.id));
          const uniqueNewPokemons = result.pokemons.filter(
              (p) => !existingIds.has(p.id)
          );
          return [...prevPokemons, ...uniqueNewPokemons];
        });
        setNextUrl(result.nextUrl);
        setLoading(false);
      },
      [nextUrl, loading]
  );

  const handleSelectGeneration = async (limit: number, offset: number) => {
    setLoading(true);
    setSearchQuery("");
    setPokemons([]);

    const result = await getPokemonsByLimit(limit, offset);

    setPokemons(result.pokemons);
    setNextUrl(null);
    setLoading(false);
  };

  useEffect(() => {
    void loadMorePokemons(INITIAL_POKEMON_URL);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredPokemons = pokemons.filter((pokemon) => {
    const searchableString =
        `${pokemon.id} ${pokemon.name} ${pokemon.types.join(" ")}`.toLowerCase();
    return searchableString.includes(searchQuery.toLowerCase());
  });

  return (
      <div className="min-h-screen bg-slate-900 p-6 pt-24 flex items-center justify-center">
        <nav className="bg-red-800 w-full text-white fixed top-0 left-0 shadow-md z-50 px-4 py-2">
          <div className="container mx-auto flex items-center justify-between flex-wrap gap-2">
            <a href="#" className="flex items-center space-x-2">
              <span className="text-xl font-semibold text-white">My Pokedex</span>
            </a>

            <div className="flex-1 max-w-xs mx-4">
              <input
                  type="text"
                  placeholder="Search name, #ID, type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-1 rounded bg-white/20 text-white placeholder-white/70 focus:outline-none focus:bg-white/30 text-sm"
              />
            </div>

            <ul className="flex space-x-3 overflow-x-auto py-1">
              {GENERATIONS.map((gen) => (
                  <li key={gen.name}>
                    <button
                        type="button"
                        onClick={() => handleSelectGeneration(gen.limit, gen.offset)}
                        className="hover:text-gray-200 cursor-pointer text-xs font-bold bg-red-900 px-2 py-1 rounded transition-colors"
                    >
                      {gen.name}
                    </button>
                  </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="flex flex-col items-center w-full">
          <div className="w-full max-w-6xl h-[85vh] overflow-y-auto p-8 text-center bg-black/30 rounded-2xl shadow-2xl">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4">
              {filteredPokemons.map((pokemon) => (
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

            {filteredPokemons.length === 0 && !loading && (
                <p className="text-white my-4">No Pokemon matches your search.</p>
            )}

            {loading && <p className="text-center my-4 text-white">Loading...</p>}

            {!loading && nextUrl && !searchQuery && (
                <div className="text-center my-4">
                  <button
                      type="button"
                      onClick={() => loadMorePokemons()}
                      className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors duration-300 cursor-pointer"
                  >
                    Load More
                  </button>
                </div>
            )}
          </div>
        </div>
      </div>
  );
}
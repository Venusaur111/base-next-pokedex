"use client";

import { PokemonDetailData } from "@/types/pokemon";
import { getTypeColor } from "@/types/getTypeColor";

export interface PokemonDetailsHeaderProps {
    pokemonIdOrName: string;
    data: PokemonDetailData | null;
    generation: number;
    onGenerationChange: (generation: number) => void;
    onClose: () => void;
}

const GENERATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function PokemonDetailsHeader({
                                                 pokemonIdOrName,
                                                 data,
                                                 generation,
                                                 onGenerationChange,
                                                 onClose,
                                             }: PokemonDetailsHeaderProps) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                    <select
                        aria-label="Generation"
                        value={generation}
                        onChange={(event) =>
                            onGenerationChange(Number(event.target.value))
                        }
                        className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-100"
                    >
                        {GENERATIONS.map((gen) => (
                            <option key={gen} value={gen}>
                                Gen {gen}
                            </option>
                        ))}
                    </select>

                    <h2 className="text-lg font-bold capitalize text-slate-100">
                        {data?.name ?? pokemonIdOrName}
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-100 hover:bg-red-700"
                >
                    Close
                </button>
            </div>

            {data && (
                <div className="flex items-center gap-4">
                    {data.image && (
                        <img
                            src={data.image}
                            alt={data.name}
                            className="h-24 w-24 shrink-0 object-contain"
                        />
                    )}

                    <div className="flex flex-col gap-1">
                        <span className="font-mono text-xs text-slate-400">
                            {data.formattedId}
                        </span>

                        <span className="text-xl font-bold capitalize text-slate-100">
                            {data.name}
                        </span>

                        <div className="mt-1 flex flex-wrap gap-1.5">
                            {data.types.map((type) => (
                                <span
                                    key={type}
                                    className={`${getTypeColor(type)} rounded px-2 py-0.5 text-xs font-semibold capitalize text-white`}
                                >
                                    {type}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
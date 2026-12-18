"use client";

import { useEffect, useState } from "react";
import { PokemonDetailData } from "@/types/pokemon";
import PokemonDetailsHeader from "@/app/components/pokemon-details/PokemonDetailsHeader";
import PokemonDetailsNavigation, {
    DetailTab,
} from "@/app/components/pokemon-details/PokemonDetailsNavigation";
import GeneralTab from "@/app/components/pokemon-details/tabs/GeneralTab";
import EvolutionTab from "@/app/components/pokemon-details/tabs/EvolutionTab";
import MovePoolTab from "@/app/components/pokemon-details/tabs/MovePoolTab";

export interface PokemonDetailsProps {
    pokemonIdOrName: string;
    onClose: () => void;
}

interface DetailRequestState {
    key: string;
    data: PokemonDetailData | null;
    error: string | null;
}

export default function PokemonDetails({
                                           pokemonIdOrName,
                                           onClose,
                                       }: PokemonDetailsProps) {
    const [generation, setGeneration] = useState<number>(9);
    const [activeTab, setActiveTab] = useState<DetailTab>("general");
    const requestKey = `${pokemonIdOrName}:${generation}`;
    const [requestState, setRequestState] = useState<DetailRequestState>({
        key: "",
        data: null,
        error: null,
    });

    useEffect(() => {
        let isCancelled = false;

        fetch(
            `/api/pokemon-detail?id=${encodeURIComponent(pokemonIdOrName)}&gen=${generation}`
        )
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error("Failed to load Pokemon details.");
                }

                return (await response.json()) as PokemonDetailData;
            })
            .then((payload) => {
                if (!isCancelled) {
                    setRequestState({
                        key: requestKey,
                        data: payload,
                        error: null,
                    });
                }
            })
            .catch((fetchError) => {
                console.error("PokemonDetails fetch failed:", fetchError);
                if (!isCancelled) {
                    setRequestState({
                        key: requestKey,
                        data: null,
                        error: "Unable to load Pokemon details.",
                    });
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [pokemonIdOrName, generation, requestKey]);

    const isLoading = requestState.key !== requestKey;
    const data = requestState.key === requestKey ? requestState.data : null;
    const error = requestState.key === requestKey ? requestState.error : null;

    return (
        <aside className="flex h-[85vh] w-full flex-col overflow-y-auto scrollbar-none scrollvar-none rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl lg:w-1/2">
            <div className="sticky top-0 z-10 flex flex-col gap-3 scrollbar-none border-b border-slate-700 bg-slate-900/95 p-4 backdrop-blur">
                <PokemonDetailsHeader
                    pokemonIdOrName={pokemonIdOrName}
                    data={data}
                    generation={generation}
                    onGenerationChange={setGeneration}
                    onClose={onClose}
                />

                <PokemonDetailsNavigation
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />
            </div>

            <div className="flex flex-col gap-5 p-4 text-xs">
                {isLoading && (
                    <p className="text-slate-400">Loading details...</p>
                )}

                {error && <p className="text-red-400">{error}</p>}

                {!isLoading && !error && data && activeTab === "general" && (
                    <GeneralTab data={data} />
                )}

                {!isLoading && !error && data && activeTab === "evolution" && (
                    <EvolutionTab data={data} />
                )}

                {!isLoading && !error && data && activeTab === "movepool" && (
                    <MovePoolTab moves={data.moves} />
                )}
            </div>
        </aside>
    );
}
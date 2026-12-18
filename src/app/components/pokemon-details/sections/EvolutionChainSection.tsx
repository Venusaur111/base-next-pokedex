import { EvolutionStageNode } from "@/types/pokemon";

export interface EvolutionChainSectionProps {
    chain: EvolutionStageNode[];
}

export default function EvolutionChainSection({
                                                  chain,
                                              }: EvolutionChainSectionProps) {
    return (
        <section className="flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Evolution stages
            </h3>

            <div className="flex flex-wrap items-center gap-2">
                {chain.map((stage, index) => (
                    <div
                        key={stage.speciesName}
                        className="flex items-center gap-2"
                    >
                        {index > 0 && (
                            <div className="rounded border border-amber-600 bg-amber-900/60 px-2 py-1 text-[11px] text-amber-200">
                                {stage.triggerSummary}
                            </div>
                        )}

                        <div className="flex w-28 flex-col items-center rounded border border-slate-700 bg-slate-800 p-2">
                            {stage.image && (
                                <img
                                    src={stage.image}
                                    alt={stage.speciesName}
                                    className="h-16 w-16 object-contain"
                                />
                            )}
                            <span className="mt-1 font-semibold capitalize">
                                {stage.speciesName}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
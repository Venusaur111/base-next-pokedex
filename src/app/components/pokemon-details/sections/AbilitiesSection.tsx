import { PokemonAbilityDetail } from "@/types/pokemon";

export interface AbilitiesSectionProps {
    abilities: PokemonAbilityDetail[];
}

export default function AbilitiesSection({
                                             abilities,
                                         }: AbilitiesSectionProps) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Abilities
            </h3>

            <div className="flex flex-wrap gap-2">
                {abilities.map((ability) => (
                    <span
                        key={ability.name}
                        className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 capitalize"
                    >
                        {ability.name.replaceAll("-", " ")}
                        {ability.isHidden && (
                            <span className="ml-2 rounded bg-purple-700 px-1.5 py-0.5 text-[10px] uppercase text-white">
                                hidden
                            </span>
                        )}
                    </span>
                ))}
            </div>
        </section>
    );
}
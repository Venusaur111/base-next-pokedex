import { PokemonFlavorEntry } from "@/types/pokemon";

export interface DescriptionSectionProps {
    descriptions: PokemonFlavorEntry[];
}

export default function DescriptionSection({
                                               descriptions,
                                           }: DescriptionSectionProps) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Descriptions
            </h3>

            {descriptions.length === 0 ? (
                <p className="text-slate-400">No descriptions available.</p>
            ) : (
                descriptions.map((entry, index) => (
                    <p
                        key={`${entry.version}-${index}`}
                        className="rounded border border-slate-700 bg-slate-800/60 p-2.5"
                    >
                        <span className="mr-2 font-semibold uppercase text-amber-300">
                            [{entry.version}]
                        </span>
                        {entry.text}
                    </p>
                ))
            )}
        </section>
    );
}
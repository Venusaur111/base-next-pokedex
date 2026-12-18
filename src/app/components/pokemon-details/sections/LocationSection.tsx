import { PokemonLocationEntry } from "@/types/pokemon";

export interface LocationSectionProps {
    locations: PokemonLocationEntry[];
}

export default function LocationSection({ locations }: LocationSectionProps) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Locations
            </h3>

            {locations.length === 0 ? (
                <p className="text-slate-400">No encounter data.</p>
            ) : (
                locations.map((entry) => (
                    <div
                        key={entry.location}
                        className="flex items-center justify-between gap-2 rounded bg-slate-800/60 px-3 py-1.5"
                    >
                        <span className="capitalize">{entry.location}</span>
                        <span className="text-slate-400">
                            {entry.versions.join(", ")}
                        </span>
                    </div>
                ))
            )}
        </section>
    );
}
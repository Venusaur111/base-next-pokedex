import { PokemonDetailData } from "@/types/pokemon";

export interface StatsSectionProps {
    stats: PokemonDetailData["stats"];
}

const STAT_ROWS: {
    key: keyof PokemonDetailData["stats"];
    label: string;
    max: number;
}[] = [
    { key: "hp", label: "HP", max: 255 },
    { key: "atk", label: "Atk", max: 190 },
    { key: "def", label: "Def", max: 250 },
    { key: "spa", label: "SpA", max: 194 },
    { key: "spd", label: "SpD", max: 250 },
    { key: "spe", label: "Spe", max: 200 },
    { key: "bst", label: "BST", max: 780 },
];

function getStatBarColor(value: number, max: number): string {
    // Clamp ratio in [0, 1] then interpolate hue from red (0 deg) to blue (240 deg)
    const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
    const hue = Math.round(ratio * 240);

    return `hsl(${hue}, 82%, 52%)`;
}

export default function StatsSection({ stats }: StatsSectionProps) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Stats
            </h3>

            {STAT_ROWS.map(({ key, label, max }) => {
                const value = stats[key];
                const widthPercent = Math.min(
                    100,
                    Math.round((value / max) * 100)
                );
                const barColor = getStatBarColor(value, max);

                return (
                    <div key={key} className="flex items-center gap-2">
                        <span className="w-10 font-semibold">{label}</span>
                        <span className="w-9 text-right font-mono">
                            {value}
                        </span>
                        <div className="h-2.5 flex-1 overflow-hidden rounded bg-slate-800">
                            <div
                                className="h-full transition-all duration-300"
                                style={{
                                    width: `${widthPercent}%`,
                                    backgroundColor: barColor,
                                }}
                            />
                        </div>
                    </div>
                );
            })}
        </section>
    );
}
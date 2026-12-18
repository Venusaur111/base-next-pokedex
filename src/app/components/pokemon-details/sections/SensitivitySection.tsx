import { TypeMultiplier } from "@/types/pokemon";
import { getTypeColor } from "@/types/getTypeColor";

export interface SensitivitySectionProps {
    sensitivities: TypeMultiplier[];
}

export default function SensitivitySection({
                                               sensitivities,
                                           }: SensitivitySectionProps) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Sensitivity
            </h3>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {sensitivities.map((entry) => (
                    <div
                        key={entry.type}
                        className="flex items-center justify-between rounded border border-slate-700 bg-slate-800 px-2 py-1"
                    >
                        <div className="flex items-center gap-1.5 truncate">
                            <span
                                className={`${getTypeColor(entry.type)} inline-block h-3 w-3 shrink-0 rounded-sm`}
                            />
                            <span className="truncate capitalize">
                                {entry.type}
                            </span>
                        </div>
                        <span className="font-mono font-bold">
                            x{entry.multiplier}
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
}
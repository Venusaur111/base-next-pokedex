export interface EggGroupsSectionProps {
    eggGroups: string[];
}

export default function EggGroupsSection({
                                             eggGroups,
                                         }: EggGroupsSectionProps) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Egg group
            </h3>

            <div className="flex flex-wrap gap-2">
                {eggGroups.map((group) => (
                    <span
                        key={group}
                        className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 capitalize"
                    >
                        {group}
                    </span>
                ))}
            </div>
        </section>
    );
}
"use client";

export type DetailTab = "general" | "evolution" | "movepool";

export interface PokemonDetailsNavigationProps {
    activeTab: DetailTab;
    onTabChange: (tab: DetailTab) => void;
}

const TABS: { id: DetailTab; label: string }[] = [
    { id: "general", label: "General" },
    { id: "evolution", label: "Evolution" },
    { id: "movepool", label: "Move-pool" },
];

export default function PokemonDetailsNavigation({
                                                     activeTab,
                                                     onTabChange,
                                                 }: PokemonDetailsNavigationProps) {
    return (
        <nav
            aria-label="Pokemon details sections"
            className="flex gap-2 border-t border-slate-800 pt-2 text-xs"
        >
            {TABS.map((tab) => {
                const isActive = activeTab === tab.id;

                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onTabChange(tab.id)}
                        className={`rounded px-3 py-1.5 font-semibold transition-colors ${
                            isActive
                                ? "bg-red-700 text-white"
                                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </nav>
    );
}
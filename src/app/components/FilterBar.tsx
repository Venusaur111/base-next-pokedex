
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
    FilterConfig,
    FilterOptions,
    StatRangeKey,
} from "@/services/filterService";

import { SortField, SortOrder } from "@/services/sortService";
import { getTypeColor } from "@/types/getTypeColor";

type FilterPanel = "types" | "abilities" | "moves" | "stats" | null;

export interface FilterBarProps {
    options: FilterOptions;
    currentFilter: FilterConfig;
    currentSort: SortField;
    currentOrder: SortOrder;
    limit: number;
    offset: number;
}

const DEFAULT_LIMIT = 9;

const STAT_FIELDS: { key: StatRangeKey; label: string }[] = [
    { key: "hp", label: "HP" },
    { key: "atk", label: "Atk" },
    { key: "def", label: "Def" },
    { key: "spa", label: "SpA" },
    { key: "spd", label: "SpD" },
    { key: "spe", label: "Spe" },
    { key: "bst", label: "BST" },
];

const LIGHT_TYPES = [
    "normal",
    "electric",
    "ice",
    "flying",
    "fairy",
];

export default function FilterBar({
                                      options,
                                      currentFilter,
                                      currentSort,
                                      currentOrder,
                                      limit,
                                      offset,
                                  }: FilterBarProps) {
    const router = useRouter();

    const [activePanel, setActivePanel] = useState<FilterPanel>(null);
    const [optionSearch, setOptionSearch] = useState("");

    const [statDraft, setStatDraft] = useState<Record<string, string>>(() => {
        const initial: Record<string, string> = {};

        for (const { key } of STAT_FIELDS) {
            const range = currentFilter.stats[key];

            if (range?.min !== undefined) {
                initial[`min${key}`] = String(range.min);
            }

            if (range?.max !== undefined) {
                initial[`max${key}`] = String(range.max);
            }
        }

        return initial;
    });

    const navigateWithParams = (
        mutate: (params: URLSearchParams) => void
    ) => {
        const params = new URLSearchParams();

        if (currentFilter.query) {
            params.set("q", currentFilter.query);
        }

        if (currentFilter.type) {
            params.set("type", currentFilter.type);
        }

        if (currentFilter.ability) {
            params.set("ability", currentFilter.ability);
        }

        if (currentFilter.move) {
            params.set("move", currentFilter.move);
        }

        for (const { key } of STAT_FIELDS) {
            const range = currentFilter.stats[key];
            const capitalizedKey =
                `${key.charAt(0).toUpperCase()}${key.slice(1)}`;

            if (range?.min !== undefined) {
                params.set(`min${capitalizedKey}`, String(range.min));
            }

            if (range?.max !== undefined) {
                params.set(`max${capitalizedKey}`, String(range.max));
            }
        }

        params.set("limit", String(limit));
        params.set("offset", String(offset));
        params.set("sort", currentSort);
        params.set("order", currentOrder);

        mutate(params);

        router.push(`/?${params.toString()}`);
    };

    const togglePanel = (panel: Exclude<FilterPanel, null>) => {
        setOptionSearch("");

        setActivePanel((previous) =>
            previous === panel ? null : panel
        );
    };

    const selectOption = (
        key: "type" | "ability" | "move",
        value: string
    ) => {
        navigateWithParams((params) => {
            if (params.get(key) === value) {
                params.delete(key);
            } else {
                params.set(key, value);
            }

            // Restart pagination after changing a filter
            params.set("limit", String(DEFAULT_LIMIT));
            params.set("offset", "0");
        });
    };

    const applyStats = () => {
        navigateWithParams((params) => {
            for (const { key } of STAT_FIELDS) {
                const capitalizedKey =
                    `${key.charAt(0).toUpperCase()}${key.slice(1)}`;

                const minKey = `min${capitalizedKey}`;
                const maxKey = `max${capitalizedKey}`;

                const minValue = statDraft[`min${key}`]?.trim();
                const maxValue = statDraft[`max${key}`]?.trim();

                if (minValue) {
                    params.set(minKey, minValue);
                } else {
                    params.delete(minKey);
                }

                if (maxValue) {
                    params.set(maxKey, maxValue);
                } else {
                    params.delete(maxKey);
                }
            }

            params.set("limit", String(DEFAULT_LIMIT));
            params.set("offset", "0");
        });
    };

    const clearAllFilters = () => {
        setStatDraft({});

        router.push(
            `/?limit=${DEFAULT_LIMIT}&offset=0&sort=${currentSort}&order=${currentOrder}`
        );
    };

    const filteredList = (items: string[]) =>
        items.filter((item) =>
            item.includes(optionSearch.trim().toLowerCase())
        );

    return (
        <section className="w-full max-w-6xl mb-3 bg-slate-800/90 px-4 py-3 rounded-xl border border-slate-700 text-xs text-slate-200">
            <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-400 mr-1">
                    Filter:
                </span>

                <button
                    type="button"
                    onClick={() => togglePanel("types")}
                    className={`px-3 py-1 rounded ${
                        activePanel === "types" || currentFilter.type
                            ? "bg-red-700 text-white font-bold"
                            : "bg-slate-700 hover:bg-slate-600"
                    }`}
                >
                    Types{currentFilter.type ? `: ${currentFilter.type}` : ""}
                </button>

                <button
                    type="button"
                    onClick={() => togglePanel("abilities")}
                    className={`px-3 py-1 rounded ${
                        activePanel === "abilities" || currentFilter.ability
                            ? "bg-red-700 text-white font-bold"
                            : "bg-slate-700 hover:bg-slate-600"
                    }`}
                >
                    Abilities{currentFilter.ability
                    ? `: ${currentFilter.ability}`
                    : ""}
                </button>

                <button
                    type="button"
                    onClick={() => togglePanel("moves")}
                    className={`px-3 py-1 rounded ${
                        activePanel === "moves" || currentFilter.move
                            ? "bg-red-700 text-white font-bold"
                            : "bg-slate-700 hover:bg-slate-600"
                    }`}
                >
                    Moves{currentFilter.move
                    ? `: ${currentFilter.move}`
                    : ""}
                </button>

                <button
                    type="button"
                    onClick={() => togglePanel("stats")}
                    className={`px-3 py-1 rounded ${
                        activePanel === "stats" ||
                        Object.keys(currentFilter.stats).length > 0
                            ? "bg-red-700 text-white font-bold"
                            : "bg-slate-700 hover:bg-slate-600"
                    }`}
                >
                    Stats
                </button>

                <button
                    type="button"
                    onClick={clearAllFilters}
                    className="ml-auto px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-700 text-slate-300 border border-slate-600"
                >
                    Reset
                </button>
            </div>

            {activePanel && activePanel !== "stats" && (
                <div className="mt-3 pt-3 border-t border-slate-700">
                    <input
                        type="text"
                        value={optionSearch}
                        onChange={(event) =>
                            setOptionSearch(event.target.value)
                        }
                        placeholder={`Search ${activePanel}...`}
                        className="mb-2 w-full max-w-xs px-2.5 py-1 rounded bg-slate-900 border border-slate-600 text-slate-100"
                    />

                    <div className="max-h-48 overflow-y-auto flex flex-wrap gap-1.5">
                        {filteredList(options[activePanel]).map((entry) => {
                            const field =
                                activePanel === "types"
                                    ? "type"
                                    : activePanel === "abilities"
                                        ? "ability"
                                        : "move";

                            const isSelected =
                                currentFilter[field] === entry;

                            if (activePanel === "types") {
                                const isLightType =
                                    LIGHT_TYPES.includes(entry);

                                return (
                                    <button
                                        key={entry}
                                        type="button"
                                        onClick={() =>
                                            selectOption("type", entry)
                                        }
                                        className={`${getTypeColor(entry)} ${
                                            isLightType
                                                ? "text-slate-900"
                                                : "text-white"
                                        } px-3 py-1.5 rounded-md border-2 transition-all capitalize ${
                                            isSelected
                                                ? "border-white ring-2 ring-white/50 font-bold scale-105"
                                                : "border-transparent hover:border-white/60"
                                        }`}
                                    >
                                        {entry}
                                    </button>
                                );
                            }

                            return (
                                <button
                                    key={entry}
                                    type="button"
                                    onClick={() =>
                                        selectOption(field, entry)
                                    }
                                    className={`px-2 py-1 rounded border ${
                                        isSelected
                                            ? "bg-emerald-700 border-emerald-500 text-white font-semibold"
                                            : "bg-slate-900 border-slate-700 hover:border-slate-500"
                                    }`}
                                >
                                    {entry}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {activePanel === "stats" && (
                <div className="mt-3 pt-3 border-t border-slate-700 flex flex-wrap items-end gap-3">
                    {STAT_FIELDS.map(({ key, label }) => (
                        <div
                            key={key}
                            className="flex flex-col gap-1"
                        >
                            <span className="font-semibold text-slate-300">
                                {label}
                            </span>

                            <div className="flex items-center gap-1">
                                <input
                                    type="number"
                                    min={0}
                                    placeholder="min"
                                    value={statDraft[`min${key}`] ?? ""}
                                    onChange={(event) =>
                                        setStatDraft((previous) => ({
                                            ...previous,
                                            [`min${key}`]: event.target.value,
                                        }))
                                    }
                                    className="w-16 px-1.5 py-1 rounded bg-slate-900 border border-slate-600 text-slate-100"
                                />

                                <input
                                    type="number"
                                    min={0}
                                    placeholder="max"
                                    value={statDraft[`max${key}`] ?? ""}
                                    onChange={(event) =>
                                        setStatDraft((previous) => ({
                                            ...previous,
                                            [`max${key}`]: event.target.value,
                                        }))
                                    }
                                    className="w-16 px-1.5 py-1 rounded bg-slate-900 border border-slate-600 text-slate-100"
                                />
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={applyStats}
                        className="px-3 py-1.5 rounded bg-red-700 hover:bg-red-600 text-white font-semibold"
                    >
                        Apply stats
                    </button>
                </div>
            )}
        </section>
    );
}

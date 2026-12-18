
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

const STAT_LIMITS: Record<StatRangeKey, number> = {
    hp: 255,
    atk: 255,
    def: 255,
    spa: 255,
    spd: 255,
    spe: 255,
    bst: 1125,
};

const LIGHT_TYPES = [
    "normal",
    "electric",
    "ice",
    "flying",
    "fairy",
];

type StatDraft = Record<
    StatRangeKey,
    {
        min: number;
        max: number;
    }
>;

function createInitialStatDraft(
    currentFilter: FilterConfig
): StatDraft {
    const initial = {} as StatDraft;

    for (const { key } of STAT_FIELDS) {
        const range = currentFilter.stats[key];

        initial[key] = {
            min: range?.min ?? 0,
            max: range?.max ?? STAT_LIMITS[key],
        };
    }

    return initial;
}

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

    const [statDraft, setStatDraft] = useState<StatDraft>(() =>
        createInitialStatDraft(currentFilter)
    );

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

    const togglePanel = (
        panel: Exclude<FilterPanel, null>
    ) => {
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

            params.set("limit", String(DEFAULT_LIMIT));
            params.set("offset", "0");
        });
    };

    const updateStatRange = (
        key: StatRangeKey,
        field: "min" | "max",
        value: number
    ) => {
        setStatDraft((previous) => {
            const current = previous[key];

            if (field === "min") {
                return {
                    ...previous,
                    [key]: {
                        min: Math.min(value, current.max),
                        max: current.max,
                    },
                };
            }

            return {
                ...previous,
                [key]: {
                    min: current.min,
                    max: Math.max(value, current.min),
                },
            };
        });
    };

    const applyStats = () => {
        navigateWithParams((params) => {
            for (const { key } of STAT_FIELDS) {
                const capitalizedKey =
                    `${key.charAt(0).toUpperCase()}${key.slice(1)}`;

                const minKey = `min${capitalizedKey}`;
                const maxKey = `max${capitalizedKey}`;

                const range = statDraft[key];

                if (range.min > 0) {
                    params.set(minKey, String(range.min));
                } else {
                    params.delete(minKey);
                }

                if (range.max < STAT_LIMITS[key]) {
                    params.set(maxKey, String(range.max));
                } else {
                    params.delete(maxKey);
                }
            }

            params.set("limit", String(DEFAULT_LIMIT));
            params.set("offset", "0");
        });
    };

    const clearAllFilters = () => {
        setStatDraft(
            createInitialStatDraft({
                ...currentFilter,
                stats: {},
            })
        );

        setActivePanel(null);
        setOptionSearch("");

        router.push(
            `/?limit=${DEFAULT_LIMIT}&offset=0&sort=${currentSort}&order=${currentOrder}`
        );
    };

    const filteredList = (items: string[]) =>
        items.filter((item) =>
            item.toLowerCase().includes(
                optionSearch.trim().toLowerCase()
            )
        );

    return (
        <section className="mb-3 w-full max-w-6xl rounded-xl border border-slate-700 bg-slate-800/90 px-4 py-3 text-xs text-slate-200">
            <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 font-semibold text-slate-400">
                    Filter:
                </span>

                <button
                    type="button"
                    onClick={() => togglePanel("types")}
                    className={`rounded px-3 py-1 ${
                        activePanel === "types" || currentFilter.type
                            ? "bg-red-700 font-bold text-white"
                            : "bg-slate-700 hover:bg-slate-600"
                    }`}
                >
                    Types{currentFilter.type ? `: ${currentFilter.type}` : ""}
                </button>

                <button
                    type="button"
                    onClick={() => togglePanel("abilities")}
                    className={`rounded px-3 py-1 ${
                        activePanel === "abilities" || currentFilter.ability
                            ? "bg-red-700 font-bold text-white"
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
                    className={`rounded px-3 py-1 ${
                        activePanel === "moves" || currentFilter.move
                            ? "bg-red-700 font-bold text-white"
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
                    className={`rounded px-3 py-1 ${
                        activePanel === "stats" ||
                        Object.keys(currentFilter.stats).length > 0
                            ? "bg-red-700 font-bold text-white"
                            : "bg-slate-700 hover:bg-slate-600"
                    }`}
                >
                    Stats
                </button>

                <button
                    type="button"
                    onClick={clearAllFilters}
                    className="ml-auto rounded border border-slate-600 bg-slate-900 px-2.5 py-1 text-slate-300 hover:bg-slate-700"
                >
                    Reset
                </button>
            </div>

            {activePanel && activePanel !== "stats" && (
                <div className="mt-3 border-t border-slate-700 pt-3">
                    <input
                        type="text"
                        value={optionSearch}
                        onChange={(event) =>
                            setOptionSearch(event.target.value)
                        }
                        placeholder={`Search ${activePanel}...`}
                        className="mb-2 w-full max-w-xs rounded border border-slate-600 bg-slate-900 px-2.5 py-1 text-slate-100"
                    />

                    <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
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
                                        } rounded-md border-2 px-3 py-1.5 capitalize transition-all ${
                                            isSelected
                                                ? "scale-105 border-white font-bold ring-2 ring-white/50"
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
                                    className={`rounded border px-2 py-1 ${
                                        isSelected
                                            ? "border-emerald-500 bg-emerald-700 font-semibold text-white"
                                            : "border-slate-700 bg-slate-900 hover:border-slate-500"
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
                <div className="mt-3 border-t border-slate-700 pt-3">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {STAT_FIELDS.map(({ key, label }) => {
                            const range = statDraft[key];
                            const maxLimit = STAT_LIMITS[key];

                            return (
                                <div
                                    key={key}
                                    className="rounded-lg border border-slate-700 bg-slate-900/70 p-3"
                                >
                                    <div className="mb-3 flex items-center justify-between">
                                        <span className="font-bold text-slate-100">
                                            {label}
                                        </span>

                                        <span className="font-semibold text-sky-300">
                                            {range.min} – {range.max}
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <div className="mb-1 flex justify-between">
                                                <label
                                                    htmlFor={`min-${key}`}
                                                    className="text-slate-400"
                                                >
                                                    Minimum
                                                </label>

                                                <span className="font-semibold text-emerald-400">
                                                    {range.min}
                                                </span>
                                            </div>

                                            <input
                                                id={`min-${key}`}
                                                type="range"
                                                min={0}
                                                max={range.max}
                                                step={1}
                                                value={range.min}
                                                onChange={(event) =>
                                                    updateStatRange(
                                                        key,
                                                        "min",
                                                        Number(event.target.value)
                                                    )
                                                }
                                                className="h-2 w-full cursor-pointer accent-emerald-500"
                                            />
                                        </div>

                                        <div>
                                            <div className="mb-1 flex justify-between">
                                                <label
                                                    htmlFor={`max-${key}`}
                                                    className="text-slate-400"
                                                >
                                                    Maximum
                                                </label>

                                                <span className="font-semibold text-red-400">
                                                    {range.max}
                                                </span>
                                            </div>

                                            <input
                                                id={`max-${key}`}
                                                type="range"
                                                min={range.min}
                                                max={maxLimit}
                                                step={1}
                                                value={range.max}
                                                onChange={(event) =>
                                                    updateStatRange(
                                                        key,
                                                        "max",
                                                        Number(event.target.value)
                                                    )
                                                }
                                                className="h-2 w-full cursor-pointer accent-red-500"
                                            />
                                        </div>

                                        <div className="flex justify-between text-[10px] text-slate-500">
                                            <span>0</span>
                                            <span>{maxLimit}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-slate-400">
                            Adjust the minimum and maximum values for each stat.
                        </p>

                        <button
                            type="button"
                            onClick={applyStats}
                            className="rounded bg-red-700 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-600"
                        >
                            Apply stats
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

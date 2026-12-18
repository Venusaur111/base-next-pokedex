
import Link from "next/link";

import {
    FilterConfig,
    StatRangeKey,
} from "@/services/filterService";

import {
    SortField,
    SortOrder,
} from "@/services/sortService";

export interface SortBarProps {
    currentSort: SortField;
    currentOrder: SortOrder;
    searchQuery: string;
    currentFilter: FilterConfig;
    limit: number;
    offset: number;
}

const SORT_COLUMNS: {
    field: SortField;
    label: string;
    defaultOrder: SortOrder;
}[] = [
    { field: "id", label: "#", defaultOrder: "asc" },
    { field: "name", label: "Name", defaultOrder: "asc" },
    { field: "hp", label: "HP", defaultOrder: "desc" },
    { field: "atk", label: "Atk", defaultOrder: "desc" },
    { field: "def", label: "Def", defaultOrder: "desc" },
    { field: "spa", label: "SpA", defaultOrder: "desc" },
    { field: "spd", label: "SpD", defaultOrder: "desc" },
    { field: "spe", label: "Spe", defaultOrder: "desc" },
    { field: "bst", label: "BST", defaultOrder: "desc" },
];

const STAT_KEYS: StatRangeKey[] = [
    "hp",
    "atk",
    "def",
    "spa",
    "spd",
    "spe",
    "bst",
];

export default function SortBar({
                                    currentSort,
                                    currentOrder,
                                    searchQuery,
                                    currentFilter,
                                    limit,
                                    offset,
                                }: SortBarProps) {
    const buildSortHref = (
        field: SortField,
        defaultOrder: SortOrder
    ) => {
        const nextOrder: SortOrder =
            currentSort === field
                ? currentOrder === "asc"
                    ? "desc"
                    : "asc"
                : defaultOrder;

        const params = new URLSearchParams();

        if (searchQuery) {
            params.set("q", searchQuery);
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

        for (const key of STAT_KEYS) {
            const range = currentFilter.stats[key];

            const capitalizedKey =
                `${key.charAt(0).toUpperCase()}${key.slice(1)}`;

            if (range?.min !== undefined) {
                params.set(
                    `min${capitalizedKey}`,
                    String(range.min)
                );
            }

            if (range?.max !== undefined) {
                params.set(
                    `max${capitalizedKey}`,
                    String(range.max)
                );
            }
        }

        params.set("limit", String(limit));
        params.set("offset", String(offset));
        params.set("sort", field);
        params.set("order", nextOrder);

        return `/?${params.toString()}`;
    };

    return (
        <div className="w-full max-w-6xl mb-3 flex flex-wrap items-center gap-2 bg-slate-800/90 px-4 py-2 rounded-xl border border-slate-700 text-xs text-slate-200">
            <span className="font-semibold text-slate-400 mr-1">
                Sort:
            </span>

            {SORT_COLUMNS.map((column) => {
                const isActive =
                    currentSort === column.field;

                const indicator = isActive
                    ? currentOrder === "asc"
                        ? " ^"
                        : " v"
                    : "";

                return (
                    <Link
                        key={column.field}
                        href={buildSortHref(
                            column.field,
                            column.defaultOrder
                        )}
                        className={`px-2.5 py-1 rounded transition-colors ${
                            isActive
                                ? "bg-red-700 text-white font-bold"
                                : "bg-slate-700 hover:bg-slate-600 text-slate-200"
                        }`}
                    >
                        {column.label}
                        {indicator}
                    </Link>
                );
            })}
        </div>
    );
}

import Link from "next/link";

export type SortField = "id" | "name" | "hp" | "atk" | "def" | "spa" | "spd" | "spe" | "bst";
export type SortOrder = "asc" | "desc";

export interface SortBarProps {
    currentSort: SortField;
    currentOrder: SortOrder;
    searchQuery: string;
    limit: number;
    offset: number;
}

const SORT_COLUMNS: { field: SortField; label: string; defaultOrder: SortOrder }[] = [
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

export default function SortBar({
                                    currentSort,
                                    currentOrder,
                                    searchQuery,
                                    limit,
                                    offset,
                                }: SortBarProps) {
    const buildSortHref = (field: SortField, defaultOrder: SortOrder) => {
        const nextOrder: SortOrder =
            currentSort === field ? (currentOrder === "asc" ? "desc" : "asc") : defaultOrder;
        const params = new URLSearchParams();
        if (searchQuery) params.set("q", searchQuery);
        params.set("limit", String(limit));
        params.set("offset", String(offset));
        params.set("sort", field);
        params.set("order", nextOrder);
        return `/?${params.toString()}`;
    };

    return (
        <div className="w-full max-w-6xl mb-3 flex flex-wrap items-center gap-2 bg-slate-800/90 px-4 py-2 rounded-xl border border-slate-700 text-xs text-slate-200">
            <span className="font-semibold text-slate-400 mr-1">Sort:</span>
            {SORT_COLUMNS.map((col) => {
                const isActive = currentSort === col.field;
                const indicator = isActive ? (currentOrder === "asc" ? " ^" : " v") : "";

                return (
                    <Link
                        key={col.field}
                        href={buildSortHref(col.field, col.defaultOrder)}
                        className={`px-2.5 py-1 rounded transition-colors ${
                            isActive
                                ? "bg-red-700 text-white font-bold"
                                : "bg-slate-700 hover:bg-slate-600 text-slate-200"
                        }`}
                    >
                        {col.label}
                        {indicator}
                    </Link>
                );
            })}
        </div>
    );
}
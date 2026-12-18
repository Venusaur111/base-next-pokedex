import { PokemonListItem, PokemonStatSlot, PokemonStats } from "@/types/pokemon";

export type SortField =
    | "id"
    | "name"
    | "hp"
    | "atk"
    | "def"
    | "spa"
    | "spd"
    | "spe"
    | "bst";

export type SortOrder = "asc" | "desc";

export interface SortConfig {
    field: SortField;
    order: SortOrder;
}

const VALID_SORT_FIELDS = new Set<SortField>([
    "id",
    "name",
    "hp",
    "atk",
    "def",
    "spa",
    "spd",
    "spe",
    "bst",
]);

export function extractPokemonStats(
    statSlots: readonly PokemonStatSlot[]
): PokemonStats {
    // Map PokeAPI stat slugs to compact internal keys
    const getStat = (name: string): number =>
        statSlots.find((entry) => entry.stat.name === name)?.base_stat ?? 0;

    const hp = getStat("hp");
    const atk = getStat("attack");
    const def = getStat("defense");
    const spa = getStat("special-attack");
    const spd = getStat("special-defense");
    const spe = getStat("speed");
    const bst = hp + atk + def + spa + spd + spe;

    return { hp, atk, def, spa, spd, spe, bst };
}

export function resolveSortConfig(
    rawSort?: string,
    rawOrder?: string
): SortConfig {
    // Fallback to id when an unknown sort parameter is passed in the URL
    const field: SortField =
        rawSort && VALID_SORT_FIELDS.has(rawSort as SortField)
            ? (rawSort as SortField)
            : "id";
    const order: SortOrder = rawOrder === "desc" ? "desc" : "asc";

    return { field, order };
}

function parsePokedexNumber(id: string): number {
    return Number(id.replace("#", "")) || 0;
}

export function sortPokemons(
    pokemons: readonly PokemonListItem[],
    config: SortConfig
): PokemonListItem[] {
    const direction = config.order === "asc" ? 1 : -1;

    // Copy before sorting so the caller's filtered list stays immutable
    return [...pokemons].sort((a, b) => {
        if (config.field === "name") {
            return a.name.localeCompare(b.name) * direction;
        }
        if (config.field === "id") {
            return (
                (parsePokedexNumber(a.id) - parsePokedexNumber(b.id)) * direction
            );
        }

        const statA = a.stats?.[config.field] ?? 0;
        const statB = b.stats?.[config.field] ?? 0;
        return (statA - statB) * direction;
    });
}
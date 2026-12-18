
import { PokemonListItem, PokemonStats } from "@/types/pokemon";

export type StatRangeKey = keyof PokemonStats;

export interface StatRangeFilter {
    min?: number;
    max?: number;
}

export interface FilterConfig {
    query: string;
    type: string;
    ability: string;
    move: string;
    stats: Partial<Record<StatRangeKey, StatRangeFilter>>;
}

export interface FilterOptions {
    types: string[];
    abilities: string[];
    moves: string[];
}

export interface FilterSearchParams {
    q?: string;
    type?: string;
    ability?: string;
    move?: string;
    minHp?: string;
    maxHp?: string;
    minAtk?: string;
    maxAtk?: string;
    minDef?: string;
    maxDef?: string;
    minSpa?: string;
    maxSpa?: string;
    minSpd?: string;
    maxSpd?: string;
    minSpe?: string;
    maxSpe?: string;
    minBst?: string;
    maxBst?: string;
}

export const POKEMON_TYPES = [
    "normal",
    "fire",
    "water",
    "electric",
    "grass",
    "ice",
    "fighting",
    "poison",
    "ground",
    "flying",
    "psychic",
    "bug",
    "rock",
    "ghost",
    "dragon",
    "dark",
    "steel",
    "fairy",
];

function parseOptionalNumber(raw?: string): number | undefined {
    if (raw === undefined || raw.trim() === "") {
        return undefined;
    }

    const parsed = Number(raw);

    return Number.isFinite(parsed) ? parsed : undefined;
}

function buildRange(
    rawMin?: string,
    rawMax?: string
): StatRangeFilter | undefined {
    const min = parseOptionalNumber(rawMin);
    const max = parseOptionalNumber(rawMax);

    if (min === undefined && max === undefined) {
        return undefined;
    }

    return { min, max };
}

export function resolveFilterConfig(
    params: FilterSearchParams
): FilterConfig {
    const stats: Partial<Record<StatRangeKey, StatRangeFilter>> = {};

    const ranges: [
        StatRangeKey,
            string | undefined,
            string | undefined
    ][] = [
        ["hp", params.minHp, params.maxHp],
        ["atk", params.minAtk, params.maxAtk],
        ["def", params.minDef, params.maxDef],
        ["spa", params.minSpa, params.maxSpa],
        ["spd", params.minSpd, params.maxSpd],
        ["spe", params.minSpe, params.maxSpe],
        ["bst", params.minBst, params.maxBst],
    ];

    for (const [key, rawMin, rawMax] of ranges) {
        const range = buildRange(rawMin, rawMax);

        if (range) {
            stats[key] = range;
        }
    }

    return {
        query: params.q?.trim().toLowerCase() ?? "",
        type: params.type?.trim().toLowerCase() ?? "",
        ability: params.ability?.trim().toLowerCase() ?? "",
        move: params.move?.trim().toLowerCase() ?? "",
        stats,
    };
}

export function extractFilterOptions(
    pokemons: readonly PokemonListItem[]
): FilterOptions {
    const abilities = new Set<string>();
    const moves = new Set<string>();

    for (const pokemon of pokemons) {
        for (const ability of pokemon.abilities ?? []) {
            abilities.add(ability);
        }

        for (const move of pokemon.moves ?? []) {
            moves.add(move);
        }
    }

    return {
        types: [...POKEMON_TYPES],
        abilities: Array.from(abilities).sort((a, b) =>
            a.localeCompare(b)
        ),
        moves: Array.from(moves).sort((a, b) =>
            a.localeCompare(b)
        ),
    };
}

export function filterPokemons(
    pokemons: readonly PokemonListItem[],
    config: FilterConfig
): PokemonListItem[] {
    return pokemons.filter((pokemon) => {
        if (config.query) {
            const searchableString =
                `${pokemon.id} ${pokemon.name} ${pokemon.types.join(" ")}`.toLowerCase();

            if (!searchableString.includes(config.query)) {
                return false;
            }
        }

        if (
            config.type &&
            !pokemon.types.includes(config.type)
        ) {
            return false;
        }

        if (
            config.ability &&
            !(pokemon.abilities ?? []).includes(config.ability)
        ) {
            return false;
        }

        if (
            config.move &&
            !(pokemon.moves ?? []).includes(config.move)
        ) {
            return false;
        }

        for (const [key, range] of Object.entries(config.stats) as [
            StatRangeKey,
            StatRangeFilter
        ][]) {
            const value = pokemon.stats?.[key] ?? 0;

            if (range.min !== undefined && value < range.min) {
                return false;
            }

            if (range.max !== undefined && value > range.max) {
                return false;
            }
        }

        return true;
    });
}

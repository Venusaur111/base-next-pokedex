export interface PokemonListItem {
    id: string;
    name: string;
    image: string;
    types: string[];
}

export interface PokemonPageResult {
    pokemons: PokemonListItem[];
    nextUrl: string | null;
}

export interface PokemonTypeSlot {
    slot: number;
    type: {
        name: string;
        url: string;
    };
}

export interface PokemonStatSlot {
    base_stat: number;
    stat: {
        name: string;
    };
}

export interface PokemonMoveSlot {
    move: {
        name: string;
    };
}

export interface DetailedPokemonBase {
    id: number;
    name: string;
    stats: PokemonStatSlot[];
    moves: PokemonMoveSlot[];
    types: PokemonTypeSlot[];
    sprites: {
        front_default: string | null;
        other?: {
            "official-artwork"?: {
                front_default: string | null;
            };
        };
    };
}

export type PokemonWithWeaknesses = DetailedPokemonBase & {
    weaknesses: string[];
};
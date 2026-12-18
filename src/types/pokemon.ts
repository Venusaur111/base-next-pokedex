export interface PokemonListItem {
    id: string;
    name: string;
    image: string;
    types: string[];
    abilities: string[];
    moves: string[];
    stats: PokemonStats;
}


export interface PokemonAbilitySlot {
    ability: {
        name: string;
        url: string;
    };
    is_hidden: boolean;
    slot: number;
}

export interface PokemonMoveSlot {
    move: {
        name: string;
    };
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

export interface PokemonStats {
    hp: number;
    atk: number;
    def: number;
    spa: number;
    spd: number;
    spe: number;
    bst: number;
}

export interface PokemonListItem {
    id: string;
    name: string;
    image: string;
    types: string[];
    abilities: string[];
    moves: string[];
    stats: PokemonStats;
}

export interface PokemonPageResult {
    pokemons: PokemonListItem[];
    nextUrl: string | null;
}

export interface DetailedPokemonBase {
    id: number;
    name: string;
    stats: PokemonStatSlot[];
    moves: PokemonMoveSlot[];
    types: PokemonTypeSlot[];
    abilities: PokemonAbilitySlot[];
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

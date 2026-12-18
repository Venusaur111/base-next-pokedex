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

export interface TypeMultiplier {
    type: string;
    multiplier: number;
}

export interface PokemonFlavorEntry {
    version: string;
    text: string;
}

export interface PokemonLocationEntry {
    location: string;
    versions: string[];
}

export interface PokemonAbilityDetail {
    name: string;
    isHidden: boolean;
}

export interface EvolutionStageNode {
    speciesName: string;
    id: number;
    image: string;
    triggerSummary: string;
}

export interface AlternateFormItem {
    name: string;
    image: string;
    category: "mega" | "regional" | "gigantamax" | "other";
}

export interface MovePoolEntry {
    name: string;
    learnMethods: string[];
    type: string;
    category: "physical" | "special" | "status";
    power: number | null;
    accuracy: number | null;
    effect: string;
}

export interface PokemonDetailData {
    id: number;
    formattedId: string;
    name: string;
    generation: number;
    image: string;
    types: string[];
    stats: PokemonStats;
    sensitivities: TypeMultiplier[];
    dataTable: {
        heightMeters: number;
        weightKg: number;
        genderRateText: string;
        hatchSteps: number;
        species: string;
        captureRate: number;
        baseExp: number | null;
    };
    descriptions: PokemonFlavorEntry[];
    locations: PokemonLocationEntry[];
    abilities: PokemonAbilityDetail[];
    eggGroups: string[];
    evolutionChain: EvolutionStageNode[];
    alternateForms: AlternateFormItem[];
    moves: MovePoolEntry[];
}

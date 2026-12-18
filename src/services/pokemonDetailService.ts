import {
    AlternateFormItem,
    DetailedPokemonBase,
    EvolutionStageNode,
    MovePoolEntry,
    PokemonAbilityDetail,
    PokemonDetailData,
    PokemonFlavorEntry,
    PokemonLocationEntry,
    TypeMultiplier,
} from "@/types/pokemon";
import { extractPokemonStats } from "@/services/sortService";

const POKEAPI_REVALIDATE_SECONDS = 86400;
const REQUEST_TIMEOUT_MS = 15000;
const MOVE_CONCURRENCY = 6;
const MAX_ENRICHED_MOVES = 30;
const MAX_DESCRIPTIONS = 8;
const MAX_LOCATIONS = 12;

const ALL_TYPES = [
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

const GEN_ROMAN_TO_NUMBER: Record<string, number> = {
    "generation-i": 1,
    "generation-ii": 2,
    "generation-iii": 3,
    "generation-iv": 4,
    "generation-v": 5,
    "generation-vi": 6,
    "generation-vii": 7,
    "generation-viii": 8,
    "generation-ix": 9,
};

interface SpeciesResponse {
    id: number;
    gender_rate: number;
    hatch_counter: number;
    capture_rate: number;
    generation: { name: string };
    egg_groups: { name: string }[];
    genera: { genus: string; language: { name: string } }[];
    flavor_text_entries: {
        flavor_text: string;
        language: { name: string };
        version: { name: string };
    }[];
    evolution_chain: { url: string };
    varieties: {
        is_default: boolean;
        pokemon: { name: string; url: string };
    }[];
}

interface EvolutionDetailApi {
    trigger: { name: string };
    min_level: number | null;
    item: { name: string } | null;
    held_item: { name: string } | null;
    min_happiness: number | null;
}

interface ChainLinkApi {
    species: { name: string; url: string };
    evolution_details: EvolutionDetailApi[];
    evolves_to: ChainLinkApi[];
}

interface EvolutionChainResponse {
    chain: ChainLinkApi;
}

interface EncounterResponse {
    location_area: { name: string };
    version_details: { version: { name: string } }[];
}

interface TypeRelationsResponse {
    damage_relations: {
        double_damage_from: { name: string }[];
        half_damage_from: { name: string }[];
        no_damage_from: { name: string }[];
    };
}

interface MoveDetailResponse {
    name: string;
    accuracy: number | null;
    power: number | null;
    damage_class: { name: "physical" | "special" | "status" };
    type: { name: string };
    effect_entries: {
        short_effect: string;
        effect: string;
        language: { name: string };
    }[];
}

interface PokemonMoveDetailSlot {
    move: { name: string; url: string };
    version_group_details: {
        level_learned_at: number;
        move_learn_method: { name: string };
    }[];
}

interface PokemonDetailApiResponse extends DetailedPokemonBase {
    height: number;
    weight: number;
    base_experience: number | null;
    location_area_encounters: string;
    moves: PokemonMoveDetailSlot[];
}

async function fetchJson<T>(url: string): Promise<T> {
    const response = await fetch(url, {
        next: { revalidate: POKEAPI_REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
        throw new Error(`PokeAPI detail error ${response.status} on ${url}`);
    }

    return response.json() as Promise<T>;
}

function extractIdFromUrl(url: string): number {
    const parts = url.split("/").filter(Boolean);
    return Number(parts[parts.length - 1]) || 0;
}

function formatTrigger(details: EvolutionDetailApi[]): string {
    if (!details.length) {
        return "Base";
    }

    const first = details[0];
    const parts: string[] = [];

    if (first.min_level) {
        parts.push(`Lv. ${first.min_level}`);
    }
    if (first.item) {
        parts.push(first.item.name.replaceAll("-", " "));
    }
    if (first.held_item) {
        parts.push(`hold ${first.held_item.name.replaceAll("-", " ")}`);
    }
    if (first.min_happiness) {
        parts.push(`friendship ${first.min_happiness}`);
    }
    if (!parts.length) {
        parts.push(first.trigger.name.replaceAll("-", " "));
    }

    return parts.join(" + ");
}

function flattenChain(node: ChainLinkApi, acc: EvolutionStageNode[]): void {
    const id = extractIdFromUrl(node.species.url);

    acc.push({
        speciesName: node.species.name,
        id,
        image: id
            ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
            : "",
        triggerSummary: formatTrigger(node.evolution_details),
    });

    for (const child of node.evolves_to) {
        flattenChain(child, acc);
    }
}

function classifyForm(name: string): AlternateFormItem["category"] {
    if (name.includes("-mega")) {
        return "mega";
    }
    if (name.includes("-gmax")) {
        return "gigantamax";
    }
    if (
        name.includes("-alola") ||
        name.includes("-galar") ||
        name.includes("-hisui") ||
        name.includes("-paldea")
    ) {
        return "regional";
    }

    return "other";
}

function formatGenderRate(genderRate: number): string {
    if (genderRate < 0) {
        return "Genderless";
    }

    const femalePct = (genderRate / 8) * 100;
    const malePct = 100 - femalePct;
    return `${malePct}% M / ${femalePct}% F`;
}

async function computeSensitivities(
    types: string[]
): Promise<TypeMultiplier[]> {
    const relations = await Promise.all(
        types.map((typeName) =>
            fetchJson<TypeRelationsResponse>(
                `https://pokeapi.co/api/v2/type/${encodeURIComponent(typeName)}`
            )
        )
    );

    const multipliers = new Map<string, number>();
    for (const typeName of ALL_TYPES) {
        multipliers.set(typeName, 1);
    }

    for (const relation of relations) {
        for (const entry of relation.damage_relations.double_damage_from) {
            multipliers.set(
                entry.name,
                (multipliers.get(entry.name) ?? 1) * 2
            );
        }
        for (const entry of relation.damage_relations.half_damage_from) {
            multipliers.set(
                entry.name,
                (multipliers.get(entry.name) ?? 1) * 0.5
            );
        }
        for (const entry of relation.damage_relations.no_damage_from) {
            multipliers.set(entry.name, 0);
        }
    }

    return ALL_TYPES.map((typeName) => ({
        type: typeName,
        multiplier: multipliers.get(typeName) ?? 1,
    }));
}

async function fetchMoveEntry(
    moveSlot: PokemonMoveDetailSlot
): Promise<MovePoolEntry | null> {
    try {
        const detail = await fetchJson<MoveDetailResponse>(moveSlot.move.url);
        const effectEntry = detail.effect_entries.find(
            (entry) => entry.language.name === "en"
        );
        const learnMethods = Array.from(
            new Set(
                moveSlot.version_group_details.map((entry) =>
                    entry.level_learned_at > 0
                        ? `${entry.move_learn_method.name} (Lv.${entry.level_learned_at})`
                        : entry.move_learn_method.name
                )
            )
        );

        return {
            name: detail.name,
            learnMethods,
            type: detail.type.name,
            category: detail.damage_class.name,
            power: detail.power,
            accuracy: detail.accuracy,
            effect:
                effectEntry?.short_effect ??
                effectEntry?.effect ??
                "No description available.",
        };
    } catch (error) {
        console.warn("Move detail fetch skipped:", moveSlot.move.name, error);
        return null;
    }
}

async function enrichMovesWithConcurrency(
    moveSlots: PokemonMoveDetailSlot[],
    concurrency: number
): Promise<MovePoolEntry[]> {
    const results: MovePoolEntry[] = [];
    let currentIndex = 0;

    const runWorker = async () => {
        while (currentIndex < moveSlots.length) {
            const index = currentIndex++;
            const entry = await fetchMoveEntry(moveSlots[index]);
            if (entry !== null) {
                results.push(entry);
            }
        }
    };

    const workers = Array.from(
        { length: Math.min(concurrency, moveSlots.length) },
        () => runWorker()
    );
    await Promise.all(workers);

    return results;
}

export async function getPokemonDetailData(
    idOrName: string | number,
    generationFilter?: number
): Promise<PokemonDetailData> {
    const pokemon = await fetchJson<PokemonDetailApiResponse>(
        `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(String(idOrName))}`
    );

    const speciesUrl = `https://pokeapi.co/api/v2/pokemon-species/${pokemon.id}`;
    const [species, encounters] = await Promise.all([
        fetchJson<SpeciesResponse>(speciesUrl),
        fetchJson<EncounterResponse[]>(pokemon.location_area_encounters).catch(
            () => [] as EncounterResponse[]
        ),
    ]);

    const generation = GEN_ROMAN_TO_NUMBER[species.generation.name] ?? 1;
    const activeGen = generationFilter ?? generation;

    const types = pokemon.types.map((entry) => entry.type.name);
    const sensitivities = await computeSensitivities(types);

    const evolutionResponse = await fetchJson<EvolutionChainResponse>(
        species.evolution_chain.url
    );
    const evolutionChain: EvolutionStageNode[] = [];
    flattenChain(evolutionResponse.chain, evolutionChain);

    const alternateForms: AlternateFormItem[] = species.varieties
        .filter((variety) => !variety.is_default)
        .map((variety) => {
            const formId = extractIdFromUrl(variety.pokemon.url);
            return {
                name: variety.pokemon.name,
                image: formId
                    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${formId}.png`
                    : "",
                category: classifyForm(variety.pokemon.name),
            };
        });

    const descriptions: PokemonFlavorEntry[] = species.flavor_text_entries
        .filter((entry) => entry.language.name === "en")
        .slice(0, MAX_DESCRIPTIONS)
        .map((entry) => ({
            version: entry.version.name,
            text: entry.flavor_text.replace(/[\f\n\r]+/g, " "),
        }));

    const locations: PokemonLocationEntry[] = encounters
        .slice(0, MAX_LOCATIONS)
        .map((encounter) => ({
            location: encounter.location_area.name.replaceAll("-", " "),
            versions: encounter.version_details.map((v) => v.version.name),
        }));

    const abilities: PokemonAbilityDetail[] = pokemon.abilities.map((slot) => ({
        name: slot.ability.name,
        isHidden: slot.is_hidden,
    }));

    const genusEntry = species.genera.find(
        (entry) => entry.language.name === "en"
    );

    const selectedMoves = pokemon.moves.slice(0, MAX_ENRICHED_MOVES);
    const moves = await enrichMovesWithConcurrency(
        selectedMoves,
        MOVE_CONCURRENCY
    );

    const stats = extractPokemonStats(pokemon.stats);

    return {
        id: pokemon.id,
        formattedId: `#${String(pokemon.id).padStart(3, "0")}`,
        name: pokemon.name,
        generation: activeGen,
        image:
            pokemon.sprites.other?.["official-artwork"]?.front_default ??
            pokemon.sprites.front_default ??
            "",
        types,
        stats,
        sensitivities,
        dataTable: {
            heightMeters: pokemon.height / 10,
            weightKg: pokemon.weight / 10,
            genderRateText: formatGenderRate(species.gender_rate),
            hatchSteps: (species.hatch_counter + 1) * 255,
            species: genusEntry?.genus ?? "Pokemon",
            captureRate: species.capture_rate,
            baseExp: pokemon.base_experience,
        },
        descriptions,
        locations,
        abilities,
        eggGroups: species.egg_groups.map((group) => group.name),
        evolutionChain,
        alternateForms,
        moves,
    };
}
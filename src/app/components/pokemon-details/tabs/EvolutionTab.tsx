import { PokemonDetailData } from "@/types/pokemon";
import EvolutionChainSection from "@/app/components/pokemon-details/sections/EvolutionChainSection";
import AlternativeFormsSection from "@/app/components/pokemon-details/sections/AlternativeFormsSection";

export interface EvolutionTabProps {
    data: PokemonDetailData;
}

export default function EvolutionTab({ data }: EvolutionTabProps) {
    return (
        <div className="flex flex-col gap-5">
            <EvolutionChainSection chain={data.evolutionChain} />
            <AlternativeFormsSection forms={data.alternateForms} />
        </div>
    );
}
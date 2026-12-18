import { PokemonDetailData } from "@/types/pokemon";
import StatsSection from "@/app/components/pokemon-details/sections/StatsSection";
import SensitivitySection from "@/app/components/pokemon-details/sections/SensitivitySection";
import DataSection from "@/app/components/pokemon-details/sections/DataSection";
import DescriptionSection from "@/app/components/pokemon-details/sections/DescriptionSection";
import LocationSection from "@/app/components/pokemon-details/sections/LocationSection";
import AbilitiesSection from "@/app/components/pokemon-details/sections/AbilitiesSection";
import EggGroupsSection from "@/app/components/pokemon-details/sections/EggGroupsSection";

export interface GeneralTabProps {
    data: PokemonDetailData;
}

export default function GeneralTab({ data }: GeneralTabProps) {
    return (
        <div className="flex flex-col gap-5">
            <StatsSection stats={data.stats} />
            <SensitivitySection sensitivities={data.sensitivities} />
            <DataSection data={data.dataTable} />
            <DescriptionSection descriptions={data.descriptions} />
            <LocationSection locations={data.locations} />
            <AbilitiesSection abilities={data.abilities} />
            <EggGroupsSection eggGroups={data.eggGroups} />
        </div>
    );
}
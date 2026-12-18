import { PokemonDetailData } from "@/types/pokemon";

export interface DataSectionProps {
    data: PokemonDetailData["dataTable"];
}

export default function DataSection({ data }: DataSectionProps) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Data
            </h3>

            <table className="w-full border-collapse overflow-hidden scrollbar-none rounded bg-slate-800/60">
                <tbody>
                <tr>
                    <td className="p-2 text-slate-400">Size</td>
                    <td className="p-2 font-mono">{data.heightMeters} m</td>
                    <td className="p-2 text-slate-400">Weight</td>
                    <td className="p-2 font-mono">{data.weightKg} kg</td>
                </tr>
                <tr>
                    <td className="p-2 text-slate-400">Gender ratio</td>
                    <td className="p-2">{data.genderRateText}</td>
                    <td className="p-2 text-slate-400">Hatch steps</td>
                    <td className="p-2 font-mono">{data.hatchSteps}</td>
                </tr>
                <tr>
                    <td className="p-2 text-slate-400">Species</td>
                    <td className="p-2">{data.species}</td>
                    <td className="p-2 text-slate-400">Catch rate</td>
                    <td className="p-2 font-mono">{data.captureRate}</td>
                </tr>
                <tr>
                    <td className="p-2 text-slate-400">Max / Base EXP</td>
                    <td className="p-2 font-mono" colSpan={3}>
                        {data.baseExp ?? "N/A"}
                    </td>
                </tr>
                </tbody>
            </table>
        </section>
    );
}
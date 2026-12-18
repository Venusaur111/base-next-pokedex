import { MovePoolEntry } from "@/types/pokemon";
import { getTypeColor } from "@/types/getTypeColor";

export interface MovePoolTabProps {
    moves: MovePoolEntry[];
}

export default function MovePoolTab({ moves }: MovePoolTabProps) {
    return (
        <div className="flex flex-col gap-2">
            {moves.map((move) => (
                <div
                    key={move.name}
                    className="flex flex-col gap-1 rounded border border-slate-700 bg-slate-800/80 p-2.5"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold capitalize">
                            {move.name.replaceAll("-", " ")}
                        </span>

                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                            <span
                                className={`${getTypeColor(move.type)} rounded px-1.5 py-0.5 capitalize text-white`}
                            >
                                {move.type}
                            </span>
                            <span className="rounded bg-slate-700 px-1.5 py-0.5 uppercase">
                                {move.category}
                            </span>
                            <span>Pwr: {move.power ?? "-"}</span>
                            <span>Acc: {move.accuracy ?? "-"}</span>
                        </div>
                    </div>

                    <p className="text-[11px] text-slate-400">
                        {move.learnMethods.join(", ")}
                    </p>

                    <p className="text-[11px] text-slate-200">{move.effect}</p>
                </div>
            ))}
        </div>
    );
}
import { NextRequest, NextResponse } from "next/server";
import { getPokemonDetailData } from "@/services/pokemonDetailService";

export async function GET(request: NextRequest) {
    const idOrName = request.nextUrl.searchParams.get("id")?.trim();
    const generationRaw = request.nextUrl.searchParams.get("gen");
    const generation = generationRaw ? Number(generationRaw) : undefined;

    if (!idOrName) {
        return NextResponse.json(
            { message: "Missing Pokemon identifier." },
            { status: 400 }
        );
    }

    try {
        const data = await getPokemonDetailData(
            idOrName,
            Number.isFinite(generation) ? generation : undefined
        );

        return NextResponse.json(data, { status: 200 });
    } catch (error) {
        console.error("Pokemon detail API failed:", error);

        return NextResponse.json(
            { message: "Unable to load Pokemon details." },
            { status: 500 }
        );
    }
}


import Image from "next/image";
import Link from "next/link";

export interface GenerationOption {
    name: string;
    limit: number;
    offset: number;
}

export interface NavbarProps {
    searchQuery: string;
    generations: GenerationOption[];
}

export default function Navbar({ searchQuery, generations }: NavbarProps) {
    return (
        <nav className="bg-red-800 w-full text-white fixed top-0 left-0 shadow-md z-50 px-4 py-2">
            <div className="container mx-auto flex items-center justify-between flex-wrap gap-2">
                <Link href="/" className="flex items-center gap-2 group">
                    <Image
                        src="/Icône%20Pokédex%20rouge%20rétro%20lumineuse.png"
                        alt="Pokedex icon"
                        width={44}
                        height={44}
                        priority
                        className="object-contain transition-all duration-300 group-hover:drop-shadow-[0_0_10px_#38bdf8] group-hover:scale-110"
                    />
                    <span className="text-xl font-semibold text-white">
                        My Pokedex
                    </span>
                </Link>

                <form
                    action="/"
                    method="GET"
                    className="flex-1 max-w-xs mx-4 flex gap-2"
                >
                    <input
                        type="text"
                        name="q"
                        defaultValue={searchQuery}
                        placeholder="Search name, #ID, type..."
                        className="w-full px-3 py-1 rounded bg-white/20 text-white placeholder-white/70 focus:outline-none focus:bg-white/30 text-sm"
                    />
                    <button
                        type="submit"
                        className="bg-red-950 px-3 py-1 rounded text-xs font-bold hover:bg-red-900 cursor-pointer"
                    >
                        Go
                    </button>
                </form>

                <ul className="flex space-x-3 overflow-x-auto py-1">
                    {generations.map((gen) => (
                        <li key={gen.name}>
                            <Link
                                href={`/?limit=${gen.limit}&offset=${gen.offset}`}
                                className="inline-block hover:text-gray-200 cursor-pointer text-xs font-bold bg-red-900 px-2 py-1 rounded transition-colors"
                            >
                                {gen.name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
}

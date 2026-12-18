"use client";

export interface GenerationOption {
    name: string;
    limit: number;
    offset: number;
}

export interface NavbarProps {
    searchQuery: string;
    generations: GenerationOption[];
    onSearchChange: (value: string) => void;
    onSelectGeneration: (limit: number, offset: number) => void;
}

export default function Navbar({
                                   searchQuery,
                                   generations,
                                   onSearchChange,
                                   onSelectGeneration,
                               }: NavbarProps) {
    return (
        <nav className="bg-red-800 w-full text-white fixed top-0 left-0 shadow-md z-50 px-4 py-2">
            <div className="container mx-auto flex items-center justify-between flex-wrap gap-2">
                <a href="#" className="flex items-center space-x-2">
                    <span className="text-xl font-semibold text-white">My Pokedex</span>
                </a>

                <div className="flex-1 max-w-xs mx-4">
                    <input
                        type="text"
                        placeholder="Search name, #ID, type..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full px-3 py-1 rounded bg-white/20 text-white placeholder-white/70 focus:outline-none focus:bg-white/30 text-sm"
                    />
                </div>

                <ul className="flex space-x-3 overflow-x-auto py-1">
                    {generations.map((gen) => (
                        <li key={gen.name}>
                            <button
                                type="button"
                                onClick={() => onSelectGeneration(gen.limit, gen.offset)}
                                className="hover:text-gray-200 cursor-pointer text-xs font-bold bg-red-900 px-2 py-1 rounded transition-colors"
                            >
                                {gen.name}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
}
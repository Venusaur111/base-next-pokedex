import fs from "node:fs/promises";
import path from "node:path";

export interface ErrorCatalog {
    fetchFailed: string;
    generationFailed: string;
    emptySearch: string;
}

const DEFAULT_ERRORS: ErrorCatalog = {
    fetchFailed: "Unable to load Pokemon data from PokeAPI.",
    generationFailed: "Unable to load the selected generation.",
    emptySearch: "No Pokemon matches your search.",
};

export async function getErrorCatalog(): Promise<ErrorCatalog> {
    try {
        const filePath = path.join(process.cwd(), "public", "errors.json");
        const fileContent = await fs.readFile(filePath, "utf-8");
        const parsed = JSON.parse(fileContent) as Partial<ErrorCatalog>;
        return { ...DEFAULT_ERRORS, ...parsed };
    } catch {
        // Return fallback messages when public/errors.json is missing or invalid
        return DEFAULT_ERRORS;
    }
}
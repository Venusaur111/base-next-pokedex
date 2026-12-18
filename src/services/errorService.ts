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
    "use cache";

    try {
        const filePath = path.join(process.cwd(), "public", "errors.json");
        const fileContent = await fs.readFile(filePath, "utf-8");
        const parsed = JSON.parse(fileContent) as Partial<ErrorCatalog>;
        return { ...DEFAULT_ERRORS, ...parsed };
    } catch {
        // Fallback to default catalog if public/errors.json cannot be read
        return DEFAULT_ERRORS;
    }
}
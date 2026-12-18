import { AlternateFormItem } from "@/types/pokemon";

export interface AlternativeFormsSectionProps {
    forms: AlternateFormItem[];
}

export default function AlternativeFormsSection({
                                                    forms,
                                                }: AlternativeFormsSectionProps) {
    return (
        <section className="flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase text-slate-400">
                Alternate forms
            </h3>

            {forms.length === 0 ? (
                <p className="text-slate-400">No alternate forms.</p>
            ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {forms.map((form) => (
                        <div
                            key={form.name}
                            className="flex flex-col items-center rounded border border-slate-700 bg-slate-800 p-2"
                        >
                            {form.image && (
                                <img
                                    src={form.image}
                                    alt={form.name}
                                    className="h-16 w-16 object-contain"
                                />
                            )}
                            <span className="mt-1 text-center font-semibold capitalize">
                                {form.name.replaceAll("-", " ")}
                            </span>
                            <span className="text-[10px] uppercase text-slate-400">
                                {form.category}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
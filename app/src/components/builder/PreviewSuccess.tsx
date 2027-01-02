import { useEffect, useRef } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "../ui/button";

export default function PreviewSuccess({ response, onRestart }: { response: Record<string, unknown>; onRestart: () => void }) {
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => { heading.current?.focus(); }, []);
    return <section className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:p-6 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
        <span className="mb-4 inline-flex rounded-full bg-emerald-100 p-3 dark:bg-emerald-900"><CheckCircle2 size={28} /></span>
        <h3 ref={heading} tabIndex={-1} className="text-lg font-bold outline-none">Your form passed validation</h3>
        <p className="mb-5 mt-2 text-sm leading-relaxed">Everything looks good. This was a test; no response was sent or saved.</p>
        <details className="min-w-0 rounded-lg border border-emerald-200 bg-white/70 p-3 dark:border-emerald-800 dark:bg-black/30"><summary className="cursor-pointer text-xs font-semibold">View test response · {Object.keys(response).length} fields</summary><pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(response, null, 2)}</pre></details>
        <Button type="button" variant="outline" className="mt-4 w-full sm:w-auto border-emerald-200 bg-white text-emerald-800 dark:border-emerald-800 dark:bg-black dark:text-emerald-200" onClick={onRestart}><RotateCcw size={14} />Test another response</Button>
    </section>;
}

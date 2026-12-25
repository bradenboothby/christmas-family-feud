import type { Survey } from "@/lib/game/types";

interface SurveyCardProps {
  label: string;
  survey: Survey;
  /** Shown as a badge, e.g. "×2" or "Now playing". */
  tags?: string[];
  highlighted?: boolean;
}

export function SurveyCard({ label, survey, tags = [], highlighted = false }: SurveyCardProps) {
  return (
    <article
      className={`break-inside-avoid rounded-2xl p-5 print:rounded-none print:border print:border-black print:bg-white print:p-3 print:shadow-none print:ring-0 ${
        highlighted
          ? "bg-cherry-700/60 ring-2 ring-bulb-400"
          : "bg-navy-900/80 ring-1 ring-white/10"
      }`}
    >
      <header className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold tracking-widest text-bulb-300 uppercase print:text-black">
          {label}
        </span>
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-bulb-400 px-2 py-0.5 text-xs font-extrabold text-navy-950 print:border print:border-black print:bg-white"
          >
            {tag}
          </span>
        ))}
      </header>
      <h2 className="mb-3 text-lg leading-snug font-bold">{survey.question}</h2>
      <ol className="space-y-1">
        {survey.answers.map((answer, i) => (
          <li
            key={answer.text}
            className="flex items-baseline gap-3 border-b border-white/10 pb-1 last:border-0 print:border-black/20"
          >
            <span className="w-5 text-right font-bold text-bulb-400 tabular-nums print:text-black">
              {i + 1}
            </span>
            <span className="flex-1">{answer.text}</span>
            <span className="font-black tabular-nums">{answer.points}</span>
          </li>
        ))}
      </ol>
      {survey.source && (
        <p className="mt-3 text-xs text-cream/50 print:text-black/60">Source: {survey.source}</p>
      )}
    </article>
  );
}

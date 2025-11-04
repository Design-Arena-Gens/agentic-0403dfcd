import { fetchLatestNews } from "@/lib/news";
import { buildShortFormBundle } from "@/lib/script";

export const dynamic = "force-dynamic";

export default async function Home() {
  const newsPackage = await fetchLatestNews();
  const bundle = buildShortFormBundle(newsPackage);
  const hasStories = bundle.sources.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-black to-zinc-950 text-zinc-100">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12 md:px-12 lg:px-16">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-semibold uppercase tracking-[0.35rem] text-indigo-400">
            TechSpace AI
          </p>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Automated Tech & Space News Capsule
          </h1>
          <p className="text-sm text-zinc-400">
            Generated {bundle.generatedAt} · Source: Google News (24h window)
          </p>
        </header>

        {hasStories ? (
          <>
            <section className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-indigo-500/20 backdrop-blur md:p-10">
              <h2 className="text-xl font-semibold uppercase tracking-widest text-indigo-300">
                YouTube Short Script
              </h2>
              <div className="mt-4 whitespace-pre-wrap text-lg leading-relaxed text-zinc-100">
                {bundle.script}
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
                <h3 className="text-lg font-semibold text-indigo-300">
                  Episode Toolkit
                </h3>
                <ul className="mt-4 space-y-4 text-sm text-zinc-200">
                  <li>
                    <span className="font-semibold text-indigo-200">
                      Title:
                    </span>{" "}
                    {bundle.title}
                  </li>
                  <li>
                    <span className="font-semibold text-indigo-200">
                      Thumbnail Text:
                    </span>{" "}
                    {bundle.thumbnailText}
                  </li>
                  <li>
                    <span className="font-semibold text-indigo-200">
                      Hashtags:
                    </span>{" "}
                    {bundle.hashtags.join(" ")}
                  </li>
                </ul>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
                <h3 className="text-lg font-semibold text-indigo-300">
                  Visual Prompts
                </h3>
                <ol className="mt-4 list-decimal space-y-3 pl-4 text-sm text-zinc-200">
                  {bundle.visualPrompts.map((prompt, index) => (
                    <li key={index}>{prompt}</li>
                  ))}
                </ol>
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
              <h3 className="text-lg font-semibold text-indigo-300">
                Verified Sources
              </h3>
              <ul className="mt-4 space-y-4 text-sm text-zinc-200">
                {bundle.sources.map((item, index) => (
                  <li key={index} className="space-y-1">
                    <p className="font-semibold text-zinc-100">{item.title}</p>
                    <p className="text-xs uppercase tracking-widest text-indigo-300">
                      {item.source}
                    </p>
                    <a
                      href={item.url}
                      className="inline-flex items-center text-indigo-200 transition hover:text-indigo-100"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.url}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </>
        ) : (
          <section className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-zinc-200">
            <h2 className="text-2xl font-semibold text-indigo-300">
              No fresh headlines detected
            </h2>
            <p className="mt-3 text-sm">
              Google News did not return verified tech or space stories in the
              past 24 hours. Please refresh shortly.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

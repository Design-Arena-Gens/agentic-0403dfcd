import { format } from "date-fns";
import type { CuratedPackage } from "./news";

export type ShortFormBundle = {
  title: string;
  script: string;
  hashtags: string[];
  thumbnailText: string;
  visualPrompts: string[];
  sources: {
    title: string;
    source: string;
    url: string;
  }[];
  generatedAt: string;
};

export function buildShortFormBundle(pkg: CuratedPackage): ShortFormBundle {
  const { stories } = pkg;

  const introLines = [
    "Did you know?",
    "TechSpace AI here with the latest orbit-shifting updates!",
  ];

  const storyLines = stories.map((story, index) => {
    const lead = storyLead(index);
    const summary = truncateSummary(story.summary || story.title, 22);
    return `${lead}${story.title} — ${summary}`;
  });

  const outroLines = [
    "Follow for your daily burst of tech and space breakthroughs!",
  ];

  const script = [...introLines, ...storyLines, ...outroLines].join("\n");

  const title =
    stories.length === 1
      ? `Today in ${stories[0].source}: ${stories[0].title}`
      : `Top ${stories.length} Tech & Space Breakthroughs Today`;

  const hashtags = buildHashtags(stories.length);
  const thumbnailText =
    stories.length === 1
      ? `NEW: ${emphasize(stories[0].source)}`
      : "TechSpace AI\nDaily Flash";

  const visualPrompts = stories.map((story) =>
    `Generate a 3-second motion graphic highlighting: ${story.title} (${story.source}). Style: high-energy, futuristic, neon accents on dark background.`
  );

  return {
    title,
    script,
    hashtags,
    thumbnailText,
    visualPrompts,
    generatedAt: format(pkg.generatedAt, "yyyy-MM-dd HH:mm 'UTC'"),
    sources: stories.map((story) => ({
      title: story.title,
      source: story.source,
      url: story.googleNewsUrl,
    })),
  };
}

function truncateSummary(text: string, maxWords: number) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) {
    return text.trim();
  }
  return `${words.slice(0, maxWords).join(" ")}…`;
}

function storyLead(index: number) {
  switch (index) {
    case 0:
      return "First up, ";
    case 1:
      return "Next, ";
    case 2:
      return "And finally, ";
    default:
      return "";
  }
}

function buildHashtags(storyCount: number) {
  const baseTags = ["#TechSpaceAI", "#TechNews", "#SpaceExploration"];
  if (storyCount > 1) {
    baseTags.push("#Innovation");
  }
  return baseTags;
}

function emphasize(text: string) {
  return text.toUpperCase();
}

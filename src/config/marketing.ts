import {
  BarChart3,
  GitCompare,
  Gavel,
  Share2,
  Sparkles,
  Zap,
} from "lucide-react";

export const LOGO_CLOUD = [
  "Acme Corp",
  "Nova Labs",
  "Pixel AI",
  "Flowstack",
  "Dataflow",
  "Synthwave",
];

export const FEATURES = [
  {
    icon: Sparkles,
    title: "Multi-Model Comparison",
    description:
      "Run one prompt across GPT, Claude, Gemini, and Grok simultaneously.",
    color: "from-violet-500/20 to-indigo-500/20",
  },
  {
    icon: Zap,
    title: "Live Streaming",
    description:
      "Watch responses stream in real-time. Each model column updates independently.",
    color: "from-cyan-500/20 to-blue-500/20",
  },
  {
    icon: Gavel,
    title: "AI Judge",
    description:
      "Automatically pick the best answer with scores, reasoning, and a leaderboard.",
    color: "from-amber-500/20 to-orange-500/20",
  },
  {
    icon: GitCompare,
    title: "Diff Engine",
    description:
      "Semantic diff between models. See added, removed, and unique sections.",
    color: "from-emerald-500/20 to-teal-500/20",
  },
  {
    icon: Share2,
    title: "Team Sharing",
    description:
      "Share comparisons with public links. Collaborate in workspaces.",
    color: "from-rose-500/20 to-pink-500/20",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    description:
      "Track tokens, cost, and usage trends. Know which models you rely on most.",
    color: "from-indigo-500/20 to-violet-500/20",
  },
];

export const FAQ_ITEMS = [
  {
    question: "Which AI models does AI Arena support?",
    answer:
      "We support OpenAI (GPT), Anthropic (Claude), Google Gemini, and xAI Grok. You can compare up to 4 models per prompt on Pro plans.",
  },
  {
    question: "How does live streaming work?",
    answer:
      "When you submit a prompt, we send requests to all selected providers in parallel. Responses stream via Server-Sent Events so you see each model's output as it's generated.",
  },
  {
    question: "What is AI Judge?",
    answer:
      "AI Judge sends all completed responses to an evaluator model that scores them on accuracy, completeness, structure, and helpfulness. You get a winner, score, and reasoning.",
  },
  {
    question: "Is there a free plan?",
    answer:
      "Yes. The Free plan includes 20 prompts per day and up to 3 models per comparison. Upgrade to Pro for unlimited prompts, all models, exports, and AI Judge.",
  },
  {
    question: "Can I export comparison results?",
    answer:
      "Pro and Agency plans support exports in Markdown, PDF, and Word formats including the prompt, all responses, metrics, and judge results.",
  },
  {
    question: "Are my API keys secure?",
    answer:
      "Provider API keys are stored server-side only and never exposed to the browser. All model requests run through our secure backend.",
  },
];

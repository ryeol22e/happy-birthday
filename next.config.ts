import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Messenger crawlers read OG tags only from <head>: Next's default bot list + KakaoTalk/Naver/Line/Telegram.
  htmlLimitedBots:
    /[\w-]-Google|Google-[\w-]|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|kakaotalk-scrap|Kakao|Line\/|TelegramBot|NaverBot/i,
  experimental: {
    agentFeedback: true,
  },
  // The OG route reads the hero photos from disk.
  outputFileTracingIncludes: { "/og": ["./public/seasons/**/*"] },
  // 90 for the full-bleed hero photo (default allowlist is [75] only).
  images: { qualities: [75, 90] },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

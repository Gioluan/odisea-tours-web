import type { MetadataRoute } from "next";
import { POSTS } from "@/content/journal";
import { allNews } from "@/lib/news";
import { TOURS } from "@/content/tours";
import { US_CITIES } from "@/content/us-cities";
import { US_STATES } from "@/content/us-states";
import { UK_CITIES } from "@/content/uk-cities";
import { AU_CITIES } from "@/content/australia-cities";

const SITE = "https://odisea-tours.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE}/soccer-tours-spain`, lastModified: now, changeFrequency: "weekly", priority: 0.98 },
    { url: `${SITE}/futbol-espana-argentina`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/madrid-barcelona-valencia-soccer-tour`, lastModified: now, changeFrequency: "weekly", priority: 0.96 },
    { url: `${SITE}/atletico-madrid-training`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE}/villarreal-training`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE}/softball-tours-spain`, lastModified: now, changeFrequency: "weekly", priority: 0.96 },
    { url: `${SITE}/soccer-tournaments-spain`, lastModified: now, changeFrequency: "weekly", priority: 0.96 },
    { url: `${SITE}/school-trips-spain`, lastModified: now, changeFrequency: "weekly", priority: 0.96 },
    { url: `${SITE}/spain-dmc`, lastModified: now, changeFrequency: "weekly", priority: 0.96 },
    { url: `${SITE}/food-and-wine-tours-spain`, lastModified: now, changeFrequency: "weekly", priority: 0.96 },
    { url: `${SITE}/cultural-tours-spain`, lastModified: now, changeFrequency: "weekly", priority: 0.96 },
    { url: `${SITE}/corporate-retreats`, lastModified: now, changeFrequency: "weekly", priority: 0.92 },
    { url: `${SITE}/tours`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE}/veterans`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE}/youth`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE}/schools`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE}/team`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/journal`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/news`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE}/plan-your-tour`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/brand`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE}/destinations`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/destinations/barcelona`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/destinations/madrid`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/destinations/valencia`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/usa`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/uk`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/australia`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const usCityRoutes: MetadataRoute.Sitemap = US_CITIES.map((c) => ({
    url: `${SITE}/usa/${c.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const usStateRoutes: MetadataRoute.Sitemap = US_STATES.map((s) => ({
    url: `${SITE}/usa/states/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const ukCityRoutes: MetadataRoute.Sitemap = UK_CITIES.map((c) => ({
    url: `${SITE}/uk/${c.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const auCityRoutes: MetadataRoute.Sitemap = AU_CITIES.map((c) => ({
    url: `${SITE}/australia/${c.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const tourRoutes: MetadataRoute.Sitemap = TOURS.map((tour) => ({
    url: `${SITE}/tours/${tour.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const journalRoutes: MetadataRoute.Sitemap = POSTS.map((post) => ({
    url: `${SITE}/journal/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const newsRoutes: MetadataRoute.Sitemap = allNews().map((post) => ({
    url: `${SITE}/news/${post.slug}`,
    lastModified: new Date(post.dateModified ?? post.date),
    changeFrequency: "weekly",
    priority: post.kind === "news" ? 0.75 : 0.85,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = [
    "dispatches",
    "field-notes",
  ].map((slug) => ({
    url: `${SITE}/journal/category/${slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [
    ...staticRoutes,
    ...tourRoutes,
    ...journalRoutes,
    ...newsRoutes,
    ...categoryRoutes,
    ...usCityRoutes,
    ...usStateRoutes,
    ...ukCityRoutes,
    ...auCityRoutes,
  ];
}

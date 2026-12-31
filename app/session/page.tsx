import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { SessionMaker } from "./SessionMaker";

const title = "Session Maker: free soccer training sessions with field drawings";
const description = "Tell us your players, their age and your time. Get a full soccer practice with drawings of every drill and a PDF with your club logo.";
const image = { url: "/session-maker/share.jpg", width: 1200, height: 630, alt: "Session Maker by Odisea Tours" };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "https://odisea-tours.com/session" },
  openGraph: { title, description, url: "https://odisea-tours.com/session", siteName: "Odisea Tours", type: "website", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

export default function Page() {
  return <div style={{ "--sm-text": "var(--font-archivo)", "--sm-loud": "var(--font-archivo-black)" } as CSSProperties}><SessionMaker /></div>;
}

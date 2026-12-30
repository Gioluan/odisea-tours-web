import type { Metadata } from "next";
import Image from "next/image";
import CoachForm from "./CoachForm";

export const metadata: Metadata = {
  title: "Take your club to Spain: soccer tours for coaches",
  description:
    "Tell us your dates and we send you a custom itinerary for your club: training with top clubs in Madrid, Valencia and Barcelona, games, hotels, buses and meals.",
  alternates: { canonical: "https://odisea-tours.com/coaches" },
  openGraph: {
    title: "Take your club to Spain",
    description: "Tell us your dates and we send you a custom itinerary.",
    url: "https://odisea-tours.com/coaches",
    images: [{ url: "/coaches/how-it-works.jpg", width: 720, height: 900, alt: "How a tour with Odisea works" }],
  },
};

const WHATSAPP =
  "https://wa.me/34670059797?text=" +
  encodeURIComponent("Hi Juan, I'm a soccer coach and I'd like to take my club to Spain. Our dates: \nWhat we want to achieve: ");

// The page behind the coach ad: same squared paper, red pen and three steps as the film.
export default function CoachesPage() {
  return (
    <div
      className="text-[#14202B]"
      style={{
        backgroundColor: "#F7F7F5",
        backgroundImage:
          "linear-gradient(rgba(191,208,224,.45) 1px,transparent 1px),linear-gradient(90deg,rgba(191,208,224,.45) 1px,transparent 1px)",
        backgroundSize: "27px 27px",
      }}
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-10 pt-28 md:pt-36 pb-16 md:pb-24 grid lg:grid-cols-[minmax(0,1fr)_400px] gap-x-16 gap-y-12 items-start">
        <div>
          <h1 className="font-display text-[clamp(2.5rem,6.2vw,4.75rem)] leading-[0.98] max-w-[16ch] text-balance">
            Tell Juan your dates and what you want to achieve
          </h1>
          <div className="mt-8 flex items-center gap-5 md:gap-7 max-w-[620px]">
            <Image
              src="/photos/juan-sanchez-odisea-tours-director.jpg"
              alt="Juan Sanchez, director of Odisea Tours"
              width={400}
              height={400}
              sizes="160px"
              priority
              className="w-28 md:w-40 h-auto shrink-0 border-[6px] border-b-[18px] border-white shadow-[0_8px_22px_rgba(20,32,43,.24)] -rotate-2"
            />
            <div>
              <p className="text-lg md:text-xl leading-relaxed">
                Some clubs come for top training, others for a tournament. Tell me what you want and
                we start planning your trip.
              </p>
              <p className="mt-2 font-bold">Juan Sanchez, director of Odisea Tours</p>
            </div>
          </div>
          <CoachForm whatsapp={WHATSAPP} />
        </div>

        <aside className="lg:sticky lg:top-28">
          <video
            src="/coaches/how-it-works.mp4"
            poster="/coaches/how-it-works.jpg"
            controls
            playsInline
            preload="none"
            width={720}
            height={900}
            aria-label="Video: how a tour to Spain works, in three steps"
            className="w-full h-auto bg-white shadow-[0_10px_30px_rgba(20,32,43,.22)]"
          />
          <h2 className="mt-8 text-xl font-bold">What we organize</h2>
          <p className="mt-2 leading-relaxed">
            Hotels, private buses, meals, training sessions, games against local teams and visits.
            Your coaches learn from the club coaches, and parents are welcome to travel with the team.
          </p>
        </aside>
      </div>
    </div>
  );
}

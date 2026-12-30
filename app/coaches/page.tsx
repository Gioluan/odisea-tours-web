import type { Metadata } from "next";
import Image from "next/image";
import CoachForm from "./CoachForm";
import Route, { StickyButton } from "./Route";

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

const CALENDLY = "https://calendly.com/juan-odisea-tours/30min";

const WRAP = "max-w-[1240px] mx-auto px-5 md:px-10";
const CITY = "font-display leading-[0.86] tracking-[-0.035em]";
const LEAD = "mt-5 text-xl md:text-2xl leading-snug max-w-[24ch] md:max-w-[26ch]";

// A paper map of the trip: Atlantic, Madrid, La Mancha, Valencia, Barcelona, the beach. The form comes first.
export default function CoachesPage() {
  return (
    <div className="relative isolate overflow-x-clip text-[#14202B]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 mix-blend-multiply bg-[url(/coaches/map/paper.webp)] bg-[length:900px] md:bg-[length:1400px] bg-top" />
      <Route />

      <Land color="#1C66AE" first>
        <div className={`${WRAP} pt-28 md:pt-36 pb-52 md:pb-72 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] gap-x-14 gap-y-10 items-start`}>
          <div className="text-white">
            <h1 className="font-display text-[clamp(2.6rem,5.2vw,4.75rem)] leading-[0.98] max-w-[13ch] text-balance">
              Tell Juan your dates and what you want to achieve
            </h1>
            <div className="mt-8 flex lg:flex-col xl:flex-row items-center lg:items-start xl:items-center gap-5 md:gap-7 max-w-[560px]">
              <Image
                src="/photos/juan-sanchez-odisea-tours-director.jpg"
                alt="Juan Sanchez, director of Odisea Tours"
                width={400}
                height={400}
                sizes="160px"
                priority
                className="w-28 md:w-40 h-auto shrink-0 border-[6px] border-b-[18px] border-white shadow-[0_12px_26px_rgba(0,0,0,.35)] -rotate-2"
              />
              <div>
                <p className="text-lg md:text-xl leading-relaxed">
                  Some clubs come for top training, others for a tournament. Tell me what you want and
                  we start planning your trip.
                </p>
                <p className="mt-2 font-bold">Juan Sanchez, director of Odisea Tours</p>
              </div>
            </div>
          </div>
          <div id="form" className="scroll-mt-24 bg-white p-5 md:p-8 shadow-[0_24px_60px_rgba(4,20,45,.42)]">
            <CoachForm whatsapp={WHATSAPP} calendly={CALENDLY} />
          </div>
        </div>
        <Way className="left-[86%] bottom-[190px] lg:left-[13%] lg:bottom-[540px]" />
        <Way className="left-[30%] bottom-[80px] lg:left-[40%] lg:bottom-[110px]" />
      </Land>

      <Land color="#C94A2D">
        <div className={`${WRAP} pt-24 md:pt-40 pb-24 md:pb-44 grid lg:grid-cols-2 gap-x-20 gap-y-20 items-center`}>
          <div className="text-white">
            <Piece name="madrid" w={1200} h={720} alt="Puerta de Alcalá in Madrid, made of cut paper" className="w-full max-w-[620px]" />
            <h2 className={`${CITY} mt-6 text-[clamp(3.75rem,9.4vw,8.25rem)]`}>Madrid</h2>
            <p className={LEAD}>Train with coaches from Atlético de Madrid or the Spanish FA.</p>
          </div>
          <div className="grid gap-y-7 lg:block lg:relative lg:h-[720px]">
            <Print src="atleti" alt="A youth team in front of the Atlético de Madrid training center" className="-rotate-2 lg:absolute lg:w-[92%] lg:right-0 lg:top-0" />
            <Print src="rfef" alt="Players listening to a coach at the Spanish FA complex" className="w-[86%] justify-self-end rotate-2 lg:absolute lg:w-[78%] lg:left-0 lg:bottom-0" />
          </div>
        </div>
        <Way land className="left-[88%] top-[40px] lg:left-[52%] lg:top-[90px]" />
        <Way className="left-[94%] top-[48%] lg:left-[49.5%] lg:top-[52%]" />
        <Way className="left-[90%] bottom-[60px] lg:left-[42%] lg:bottom-[70px]" />
      </Land>

      <Land color="#FFC142">
        <div className={`${WRAP} pt-20 md:pt-28 pb-24 md:pb-36 grid lg:grid-cols-2 gap-x-20 gap-y-10 items-center`}>
          <p className="font-display text-[clamp(2.1rem,4.4vw,3.9rem)] leading-[1] max-w-[10ch] lg:max-w-[13ch] text-balance lg:order-2 lg:justify-self-end">
            Your private bus takes you from city to city
          </p>
          <Piece name="mancha" w={1100} h={540} alt="Windmills and vineyards of La Mancha, made of cut paper" className="w-full max-w-[620px]" />
        </div>
        <Way className="left-[91%] top-[40%] lg:left-[50%] lg:top-[64%]" />
        <Way className="left-[60%] bottom-[30px] lg:left-[60%] lg:bottom-[60px]" />
      </Land>

      <Land color="#11807C">
        <div className={`${WRAP} pt-24 md:pt-40 pb-24 md:pb-44 grid lg:grid-cols-2 gap-x-20 gap-y-20 items-center`}>
          <div className="text-white lg:order-2">
            <Piece name="valencia" w={1200} h={518} alt="City of Arts and Sciences in Valencia, made of cut paper" className="w-full max-w-[640px]" />
            <h2 className={`${CITY} mt-6 text-[clamp(3.75rem,8.6vw,7.5rem)]`}>Valencia</h2>
            <p className={LEAD}>Train with coaches from Valencia CF or Villarreal CF, and play a local team.</p>
          </div>
          <div className="grid gap-y-7 lg:block lg:relative lg:h-[760px]">
            <Print src="ciutat" alt="A youth team at the Valencia CF training center" className="rotate-1 lg:absolute lg:w-[92%] lg:left-0 lg:top-0" />
            <Print src="vcf" alt="A Valencia CF coach talking to young players" className="w-[86%] -rotate-2 lg:absolute lg:w-[72%] lg:left-0 lg:bottom-0" />
          </div>
        </div>
        <Way className="left-[92%] top-[46%] lg:left-[50.5%] lg:top-[50%]" />
        <Way className="left-[14%] bottom-[40px] lg:left-[45%] lg:bottom-[70px]" />
      </Land>

      <Land color="#9A2149">
        <div className={`${WRAP} pt-24 md:pt-40 pb-24 md:pb-44 grid lg:grid-cols-2 gap-x-20 gap-y-20 items-center`}>
          <div className="text-white">
            <Piece name="barcelona" w={1000} h={888} alt="The Barcelona skyline, made of cut paper" className="w-full max-w-[540px]" />
            <h2 className={`${CITY} mt-6 text-[clamp(3.4rem,6.7vw,6rem)]`}>Barcelona</h2>
            <p className={LEAD}>Train with FC Barcelona coaches and ride the Barça bus, subject to availability.</p>
          </div>
          <div className="grid gap-y-7 lg:block lg:relative lg:h-[1010px]">
            <Print src="bus" alt="Players getting on the FC Barcelona bus" className="-rotate-1 lg:absolute lg:w-full lg:right-0 lg:top-0" />
            <Print src="inbus" alt="Young players around the tables inside the bus" className="w-[86%] justify-self-end rotate-2 lg:absolute lg:w-[74%] lg:left-0 lg:top-[405px]" />
            <Print src="barca" alt="An FC Barcelona coach with young players on the pitch" className="w-[90%] -rotate-2 lg:absolute lg:w-[80%] lg:right-0 lg:bottom-0" />
          </div>
        </div>
        <Way className="left-[90%] top-[42%] lg:left-[49%] lg:top-[45%]" />
        <Way className="left-[24%] bottom-[40px] lg:left-[46%] lg:bottom-[70px]" />
      </Land>

      <Land color="#FFEBBB">
        <div className={`${WRAP} pt-24 md:pt-40`}>
          <h2 className="font-display text-[clamp(2.6rem,6.4vw,5.5rem)] leading-[0.95] max-w-[12ch] text-balance">Parents are welcome to travel too</h2>
          <div className="mt-12 md:mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-7 items-start">
            <Print src="dad" alt="A father and daughter in front of Mestalla stadium in Valencia" className="-rotate-2" />
            <Print src="dinner" alt="The group having dinner together" className="rotate-1 lg:mt-14" />
            <Print src="beach" alt="A soccer ball on the beach at sunset" className="-rotate-1 sm:col-span-2 lg:col-span-1 lg:mt-4" />
          </div>
        </div>
        <Way className="left-[70%] top-[34px] lg:left-[72%] lg:top-[150px]" />
        <Way className="left-[92%] top-[51%] lg:left-[52%] lg:top-[56%]" />
        <Way className="left-[50%] bottom-[250px] lg:left-[27%] lg:bottom-[150px]" />
        <div id="start" className={`${WRAP} pt-28 md:pt-52 pb-28 md:pb-40 grid lg:grid-cols-[minmax(0,1fr)_400px] gap-x-20 gap-y-24 items-center`}>
          <div className="bg-white p-7 md:p-12 shadow-[0_24px_60px_rgba(70,40,5,.32)] max-lg:order-2">
            <h2 className="font-display text-[clamp(2.1rem,4vw,3.5rem)] leading-[1]">We organize all of it</h2>
            <p className="mt-5 text-lg md:text-xl leading-relaxed">
              Hotels, private buses, meals, training sessions, games against local teams and visits.
              Your coaches learn from the club coaches.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a href="#form" className="h-14 px-8 grid place-items-center bg-[#D3262E] hover:bg-[#B51D25] text-white text-lg font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#14202B]">Tell Juan your dates</a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="h-14 px-7 grid place-items-center border border-[#14202B]/45 hover:border-[#14202B] text-lg font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#14202B]">Write on WhatsApp</a>
            </div>
            <p className="mt-6 text-lg">
              Or <a href={CALENDLY} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4 decoration-2 hover:text-[#B51D25]">book a call with Juan</a>
            </p>
          </div>
          <video
            src="/coaches/how-it-works.mp4"
            poster="/coaches/how-it-works.jpg"
            controls
            playsInline
            preload="none"
            width={720}
            height={900}
            aria-label="Video: how a tour to Spain works, in three steps"
            className="w-full max-w-[400px] h-auto bg-white border-[10px] border-white shadow-[0_18px_44px_rgba(70,40,5,.34)] rotate-1"
          />
        </div>
      </Land>
      <StickyButton />
    </div>
  );
}

/** One colour of the map. Its top edge is cut like paper and overlaps the colour above. */
function Land({ color, first, children }: { color: string; first?: boolean; children: React.ReactNode }) {
  return (
    <section className="relative">
      <div aria-hidden="true" className="absolute inset-0 -z-20" style={{ backgroundColor: color }}>
        {!first && (
          <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="absolute left-0 bottom-[calc(100%-1px)] w-full h-[46px] md:h-[90px] drop-shadow-[0_-7px_8px_rgba(20,10,10,.34)]">
            <path fill={color} d="M0 90V52C70 30 120 34 190 46S330 78 420 60 560 8 660 14 800 66 900 62 1040 22 1130 24 1290 70 1360 58 1420 34 1440 30V90Z" />
          </svg>
        )}
      </div>
      {children}
    </section>
  );
}

/** A place the route goes through. */
function Way({ className, land }: { className: string; land?: boolean }) {
  return <i aria-hidden="true" data-way={land ? "land" : ""} className={`absolute size-0 ${className}`} />;
}

function Piece({ name, w, h, alt, className }: { name: string; w: number; h: number; alt: string; className: string }) {
  return <Image src={`/coaches/map/${name}.webp`} alt={alt} width={w} height={h} sizes="(min-width:1024px) 620px, 92vw" className={`h-auto drop-shadow-[0_16px_12px_rgba(20,8,8,.4)] ${className}`} />;
}

function Print({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <Image
      src={`/coaches/photos/${src}.jpg`}
      alt={alt}
      width={1024}
      height={683}
      sizes="(min-width:1024px) 560px, 92vw"
      className={`h-auto w-full aspect-[3/2] object-cover border-[8px] md:border-[12px] border-white shadow-[0_3px_5px_rgba(20,8,8,.35),0_20px_40px_rgba(20,8,8,.35)] ${className}`}
    />
  );
}

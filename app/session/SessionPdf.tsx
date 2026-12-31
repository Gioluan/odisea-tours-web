import { Document, Font, Image, Page, Path, Circle, Rect, StyleSheet, Svg, Text, View, pdf } from "@react-pdf/renderer";
import { BIB, buildScene, PRINT, sceneHeight, sceneWidth, type Shape } from "@/lib/session-maker/scene";
import type { Diagram, Session, SessionRequest, Team } from "@/lib/session-maker/types";
import { inkOn, type Club } from "./club";

const INK = "#14202B", SOFT = "#4B5A66", RULE = "#D5DCD2", GRASS = "#2F7238";

let ready = false;
function fonts() {
  if (ready) return;
  const at = (f: string) => `${window.location.origin}/session-maker/${f}`;
  Font.register({ family: "Archivo", fonts: [400, 600, 700].map((w) => ({ src: at(`archivo-latin-${w}-normal.woff`), fontWeight: w })) });
  Font.register({ family: "Archivo Black", src: at("archivo-black-latin-400-normal.woff") });
  Font.registerHyphenationCallback((w) => [w]);
  ready = true;
}

const s = StyleSheet.create({
  page: { fontFamily: "Archivo", fontSize: 9.5, lineHeight: 1.4, color: INK, paddingTop: 34, paddingBottom: 46, paddingHorizontal: 36 },
  black: { fontFamily: "Archivo Black" },
  bold: { fontWeight: 700 },
  foot: { position: "absolute", left: 36, right: 36, bottom: 18, height: 14, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, lineHeight: 1.2, color: SOFT },
});

function Field({ d, width }: { d: Diagram; width: number }) {
  const h = sceneHeight(d);
  return (
    <Svg viewBox={`0 0 ${sceneWidth} ${h}`} style={{ width, height: (width * h) / sceneWidth }}>
      {buildScene(d, PRINT).map((q: Shape, i) => {
        if (q.t === "text") return <Text key={i} x={q.x} y={q.y} textAnchor="middle" fill={q.fill} style={{ fontFamily: "Archivo", fontWeight: 700, fontSize: q.size }}>{q.s}</Text>;
        const paint = { fill: q.fill ?? "none", stroke: q.stroke, strokeWidth: q.sw, strokeDasharray: q.dash };
        if (q.t === "rect") return <Rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fillOpacity={q.o ?? 1} {...paint} />;
        if (q.t === "circle") return <Circle key={i} cx={q.x} cy={q.y} r={q.r} {...paint} />;
        return <Path key={i} d={q.d} {...paint} />;
      })}
    </Svg>
  );
}

function Key() {
  const teams: [Team, string][] = [["attack", "Attackers"], ["defend", "Defenders"], ["neutral", "Neutral"], ["keeper", "Goalkeeper"]];
  const lines: [string, React.ReactNode][] = [
    ["Pass", <Path key="p" d="M1 5H18" stroke={INK} strokeWidth={1.2} />],
    ["Run", <Path key="r" d="M1 5H18" stroke={INK} strokeWidth={1.2} strokeDasharray="3 2" />],
    ["Dribble", <Path key="d" d="M1 5Q3 1 6 5Q8 9 11 5Q13 1 18 5" stroke={INK} strokeWidth={1.2} fill="none" />],
    ["Shot", <Path key="s" d="M1 5H18" stroke={INK} strokeWidth={2.4} />],
  ];
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 13, rowGap: 4, fontSize: 8, color: SOFT }}>
      {teams.map(([t, label]) => (
        <View key={t} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Svg viewBox="0 0 10 10" style={{ width: 10, height: 10 }}><Circle cx={5} cy={5} r={4.2} fill={BIB[t].fill} stroke={INK} strokeWidth={0.7} /></Svg><Text>{label}</Text>
        </View>
      ))}
      {lines.map(([label, mark]) => (
        <View key={label} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Svg viewBox="0 0 24 10" style={{ width: 24, height: 10 }}>{mark}<Path d="M23.5 5L18 2.4V7.6Z" fill={INK} /></Svg><Text>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const Foot = ({ club }: { club: Club }) => (
  <View style={s.foot} fixed>
    <Text style={{ width: 200 }}>{[club.name, club.coach && `Coach ${club.coach}`].filter(Boolean).join(", ")}</Text>
    <Text>Made with Session Maker by Odisea Tours</Text>
  </View>
);

const List = ({ items }: { items: string[] }) => (
  <View style={{ gap: 3 }}>
    {items.map((t, i) => (
      <View key={i} style={{ flexDirection: "row", gap: 6 }}>
        <Text style={{ ...s.bold, width: 9 }}>{i + 1}</Text>
        <Text style={{ flex: 1 }}>{t}</Text>
      </View>
    ))}
  </View>
);

const Head = ({ children }: { children: string }) => <Text style={{ ...s.bold, fontSize: 9.5, marginBottom: 2 }}>{children}</Text>;

function Doc({ session, request, club }: { session: Session; request: SessionRequest; club: Club }) {
  const on = inkOn(club.color);
  const total = session.drills.reduce((a, d) => a + d.minutes, 0);
  let clock = 0;
  const starts = session.drills.map((d) => (clock += d.minutes) - d.minutes);
  const facts: [string, string][] = [[String(request.players), "players"], [request.age === "adult" ? "Adult" : request.age, "age group"], [String(total), "minutes"], [String(session.drills.length), "drills"]];
  const thumb = (540 - 12 * (session.drills.length - 1)) / session.drills.length;
  const thumbH = Math.max(...session.drills.map((d) => (thumb * sceneHeight(d.diagram)) / sceneWidth));
  return (
    <Document title={session.title} author={club.name || "Session Maker by Odisea Tours"}>
      <Page size="LETTER" style={{ ...s.page, paddingTop: 0 }}>
        <View style={{ backgroundColor: club.color, color: on, marginHorizontal: -36, paddingHorizontal: 36, paddingTop: 30, paddingBottom: 24 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 58 }}>
            {club.logo ? <View style={{ width: 62, height: 62, backgroundColor: "#FFFFFF", borderRadius: 8, padding: 5 }}><Image src={club.logo} style={{ width: "100%", height: "100%", objectFit: "contain" }} /></View> : null}
            <View style={{ flex: 1 }}>
              <Text style={{ ...s.bold, fontSize: 15, lineHeight: 1.3 }}>{club.name || "Training session"}</Text>
              {club.coach ? <Text style={{ fontSize: 10.5, lineHeight: 1.3 }}>Coach {club.coach}</Text> : null}
            </View>
            {club.date ? <Text style={{ fontSize: 10 }}>{club.date}</Text> : null}
          </View>
          <Text style={{ ...s.black, fontSize: 33, lineHeight: 1.08, marginTop: 18 }}>{session.title}</Text>
          <Text style={{ fontSize: 11.5, marginTop: 8, maxWidth: 440 }}>{session.objective}</Text>
        </View>

        <View style={{ flexDirection: "row", marginTop: 16, marginBottom: 16 }}>
          {facts.map(([v, label], i) => (
            <View key={label} style={{ flex: 1, borderLeftWidth: i ? 1 : 0, borderLeftColor: RULE, paddingLeft: i ? 14 : 0 }}>
              <Text style={{ ...s.black, fontSize: 21, lineHeight: 1.1 }}>{v}</Text><Text style={{ color: SOFT }}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: "row", height: 24, borderRadius: 4, overflow: "hidden" }}>
          {session.drills.map((d, i) => (
            <View key={i} style={{ flexGrow: d.minutes, flexBasis: 0, backgroundColor: i % 2 ? "#4C9156" : GRASS, justifyContent: "center", paddingLeft: 7 }}>
              <Text style={{ ...s.bold, color: "#FFFFFF", fontSize: 9 }}>{d.minutes} min</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: "row", gap: 12, marginTop: 14 }}>
          {session.drills.map((d, i) => (
            <View key={i} style={{ width: thumb }} wrap={false}>
              <View style={{ height: thumbH, justifyContent: "flex-end" }}><Field d={d.diagram} width={thumb} /></View>
              <View style={{ marginTop: 6, gap: 3 }}>
                <Text style={{ ...s.bold, fontSize: 10.5, lineHeight: 1.2 }}>{i + 1}. {d.name}</Text>
                <Text style={{ color: SOFT, fontSize: 8.5, lineHeight: 1.2 }}>Minute {starts[i]} to {starts[i] + d.minutes}</Text>
              </View>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: "row", gap: 24, marginTop: 14, borderTopWidth: 1, borderTopColor: RULE, paddingTop: 12 }}>
          <View style={{ flex: 1 }}>
            <Head>Bring</Head>
            <View style={{ gap: 4, marginTop: 2 }}>
              {session.equipment.map((t, i) => (
                <View key={i} style={{ flexDirection: "row", gap: 7 }}>
                  <View style={{ width: 9, height: 9, marginTop: 2, borderWidth: 1, borderColor: INK, borderRadius: 1.5 }} /><Text style={{ flex: 1 }}>{t}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={{ flex: 1.3 }}>
            <Head>Ask them at the end</Head><Text>{session.finalWord}</Text>
            <View style={{ marginTop: 14 }}><Head>Notes for next time</Head></View>
            {Array.from({ length: 7 }, (_, k) => k).map((k) => <View key={k} style={{ height: 19, borderBottomWidth: 0.7, borderBottomColor: "#B9C4B5" }} />)}
          </View>
        </View>
        <View style={{ position: "absolute", left: 36, right: 36, bottom: 42 }}><Key /></View>
        <Foot club={club} />
      </Page>

      <Page size="LETTER" style={s.page}>
        {session.drills.map((d, i) => (
          <View key={i} wrap={false} style={{ marginBottom: 16, borderTopWidth: 3, borderTopColor: club.color, paddingTop: 9 }}>
            <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 8, gap: 12 }}>
              <Text style={{ ...s.black, fontSize: 17, lineHeight: 1.15, flex: 1 }}>{i + 1}. {d.name}</Text>
              <Text style={{ ...s.bold, fontSize: 11 }}>{d.minutes} min</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 16 }}>
              <View style={{ width: 250 }}>
                <Field d={d.diagram} width={250} />
                <Text style={{ fontSize: 8.5, color: SOFT, marginTop: 4 }}>{d.diagram.lengthYards} x {d.diagram.widthYards} yards. {d.diagram.caption}</Text>
                <View style={{ marginTop: 7, backgroundColor: "#FFF3D3", borderRadius: 4, paddingVertical: 7, paddingHorizontal: 9 }}>
                  <Head>Coach it</Head>{d.coachingPoints.map((t, k) => <Text key={k}>{t}</Text>)}
                </View>
              </View>
              <View style={{ flex: 1, gap: 7 }}>
                <View><Head>Set up</Head><Text>{d.setup}</Text></View>
                <View><Head>How it works</Head><List items={d.howItWorks} /></View>
                <View><Head>How to win</Head><Text>{d.scoring}</Text></View>
                <View><Head>Too hard?</Head><Text>{d.easier}</Text></View>
                <View><Head>Too easy?</Head><Text>{d.harder}</Text></View>
              </View>
            </View>
          </View>
        ))}
        <Foot club={club} />
      </Page>
    </Document>
  );
}

export async function makePdf(session: Session, request: SessionRequest, club: Club): Promise<File> {
  fonts();
  const blob = await pdf(<Doc session={session} request={request} club={club} />).toBlob();
  const name = `${club.name ? club.name + " " : ""}${session.title}`.replace(/[^\p{L}\p{N} -]/gu, "").trim().replace(/\s+/g, "-");
  return new File([blob], `${name || "training-session"}.pdf`, { type: "application/pdf" });
}

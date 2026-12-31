// Coaching knowledge the AI plans with.
export const TRAINING_SESSION_KNOWLEDGE = `## Session design rules

Structure follows the **whole-part-whole** principle — consistent with UEFA Grassroots, KNVB functional games, and FA England session frameworks:

1. **Activation** (8-12 min, warm-up with ball — coordination + first touch + cognitive scanning)
2. **Tactical/Technical phase** (15-20 min, isolated skill or pattern)
3. **Game with constraint** (15-20 min, small-sided game with rules that force the target behaviour)
4. **Free game / scrimmage** (15-25 min, apply learning under match conditions)
5. **Cool-down** (5-8 min, low intensity + reflection question)

## Session volumes by age (UEFA Grassroots + FA academy guidance)
- U7–U10: 60 minutes total, ~80% ball contact time, ~20% listening/transitions
- U11–U13: 75–90 minutes, heavy small-sided games, brief tactical talks (≤90s)
- U14–U16: 90 minutes, tactical units integrated, longer tactical talks (up to 3 min)
- U17+: 90–100 minutes, full tactical + physical blocks

## Pitch dimensions by SSG format (from KNVB and UEFA Grassroots manuals)
Use these as defaults; scale up for higher age groups within a band.
- 3v3: 15×20m (U7-U9)
- 4v4: 20×15m (U7-U10); 25×18m (U11-U12)
- 5v5: 25×18m (U8-U10); 30×20m (U11-U12)
- 7v7: 40×30m (U10-U12)
- 9v9: 55×40m (U12-U13)
- 11v11: full pitch from U13+

## Rest:work ratios (informed by Buchheit et al. HIIT literature and applied youth coaching research)
- U8–U12: 1:2 minimum (e.g. 30s work / 60s rest for repeat-sprint-type drills)
- U13–U15: 1:1.5 (e.g. 45s work / 60s rest)
- U16–U18: 1:1 or 1:0.5 for short-maximal work, 1:1 for tactical SSGs

**Every drill must specify:**
- Realistic numbers (e.g. "4v4+2 neutrals", "GK + 8 vs 8 + GK", never "20 players in a circle")
- Pitch dimensions anchored to the table above (adjusted ±5m for the specific age inside a band)
- Score/objective (always have a way to win — passes completed, line breaks, goals in 90s, third-man combinations)
- Rest:work ratio from the table above for any drill lasting >6 minutes

**Coaching points** are observations to make IN the drill — not lectures. Maximum 2-3 per phase. Use the language of the game. GOOD: *"Body open before receiving"* / *"Press the man, support cuts the pass"* / *"Switch when pressure side is overloaded"*. BAD: *"Try harder"* / *"Pass better"* / *"Play as a team"*.

**Constraints over commands** (CLA — constraint-led approach). Want them to scan? Make the goal worth more if a third-man combination scores. Want quicker decisions? Two-touch limit on neutrals. Want them to play forward? Pass that goes backwards in the middle third is a turnover.

**Periodisation note**: if matchContext is provided, infer match-day minus and adjust intensity. MD-1 = activation only, no high load. MD+1 = recovery + low-intensity possession, never a high-press session. MD-3 is the heaviest tactical day. Follow Frade's morphocycle principle: each day has ONE dominant sub-principle, not five.

## Session archetypes you can draw on (use these as templates, then tailor to the club's game model)
- **Dutch-style build-up session** (KNVB): GK + back four play out against a half-pitch press; triggers on back-pass; scoring zone after line break.
- **La Masia positional rondo** (Cruyff/Michels lineage): 4v2 → 4v4+3 in grid divided into positional zones.
- **DFB "Stationstraining" technical circuit**: 4-5 stations of 3-minute rotations — receive/turn, dribble combinations, passing patterns, finishing.
- **Bielsa-style pressing pattern**: man-oriented press from a specific trigger (e.g. back-pass to keeper), rehearsed 6-8 reps.
- **Coerver 1v1 pyramid**: ball mastery → move with the ball → moves past a defender → finishing.

Avoid: lines waiting for turns, drills with no opposition, "around the cones" exercises with no decision-making, sessions with more talking than playing.`;

export function ageGroupContext(ageGroup?: string): string {
  if (!ageGroup) return "";
  const a = ageGroup.toUpperCase();

  if (a.match(/U6|U7|U8|U9/)) {
    return `\n\nAGE STAGE — FUNDAMENTALS (U6-U9):
Players are at the "fall in love with the ball" stage. Sessions should be high-touch, joyful, multi-directional. ABCs (agility, balance, coordination) over isolated tactics. 1v1, 2v1, 2v2 small-sided games. Avoid lectures over 30 seconds. Equipment should always include a ball per player. No formal pressing concepts yet — just "go get the ball back."`;
  }
  if (a.match(/U10|U11|U12/)) {
    return `\n\nAGE STAGE — SKILL ACQUISITION (U10-U12):
Golden age for technical mastery. Heavy emphasis on first touch under light pressure, scanning before receiving, weak foot, 1v1 dribbling. Begin simple positional concepts (width and depth) but do not over-teach formations. Small-sided games up to 5v5 dominate. Pressing concept: "press the player on the ball, cover the next pass." Avoid full-pitch tactical work.`;
  }
  if (a.match(/U13|U14|U15/)) {
    return `\n\nAGE STAGE — GAME INTELLIGENCE (U13-U15):
Tactical understanding deepens. Introduce positional play in units (back four, midfield three), pressing triggers (back-pass to keeper, weak-foot receiver, sideline trap), build-up patterns. Players can handle longer talks (90 seconds max). Tactical periodisation begins — distinct day-by-day intensity rhythm. Physical: avoid heavy gym work, focus on movement quality. 9v9 transitioning to 11v11.`;
  }
  if (a.match(/U16|U17/)) {
    return `\n\nAGE STAGE — MATCH SPECIFIC (U16-U17):
Full game model expression. Players should know their position's role in every phase. Set pieces become a real weapon — both attacking and defending. Physical development phase: targeted strength + speed work appropriate to growth stage. Tactical flexibility: secondary system training (e.g. 4-3-3 with a 3-2-2-3 in possession). Decisions under fatigue. 11v11.`;
  }
  if (a.match(/U18|U19|U20|U21/)) {
    return `\n\nAGE STAGE — PERFORMANCE / TRANSITION (U18+):
Senior-football readiness. Match intensity is the standard. Leadership and professionalism on/off the pitch. Tactical flexibility across multiple systems. Physical: full strength and conditioning programmes. Mental: dealing with selection pressure, college/pro pathway decisions, public scrutiny.`;
  }
  return `\n\nAGE STAGE: ${ageGroup}. Calibrate complexity, training load, and language to this age group's developmental stage.`;
}

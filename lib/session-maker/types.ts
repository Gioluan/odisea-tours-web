export type Team = "attack" | "defend" | "neutral" | "keeper";
export type MoveKind = "pass" | "run" | "dribble" | "shot";
export type Side = "left" | "right" | "top" | "bottom";

export interface DPlayer { id: string; team: Team; x: number; y: number }
export interface DMove { step: number; kind: MoveKind; player: string; toPlayer: string; x: number; y: number }
export interface Diagram {
  field: "grid" | "half" | "full";
  lengthYards: number;
  widthYards: number;
  players: DPlayer[];
  ballAt: string;
  goals: { side: Side; position: number; size: "mini" | "full" }[];
  cones: { x: number; y: number }[];
  zones: { x: number; y: number; w: number; h: number; label: string }[];
  moves: DMove[];
  caption: string;
}
export interface Drill {
  name: string;
  minutes: number;
  setup: string;
  howItWorks: string[];
  scoring: string;
  coachingPoints: string[];
  easier: string;
  harder: string;
  diagram: Diagram;
}
export interface Session {
  title: string;
  objective: string;
  equipment: string[];
  drills: Drill[];
  finalWord: string;
}
export interface SessionRequest { players: number; age: string; minutes: number; topic: string }

export const AGES = ["U6", "U7", "U8", "U9", "U10", "U11", "U12", "U13", "U14", "U15", "U16", "U17", "U18", "U19", "adult"];
export const MINUTES = [45, 60, 75, 90, 105, 120];
export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 30;

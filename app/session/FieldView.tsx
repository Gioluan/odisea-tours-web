import { memo } from "react";
import { buildScene, SCREEN, sceneHeight, sceneWidth, type Shape } from "@/lib/session-maker/scene";
import type { Diagram } from "@/lib/session-maker/types";

const draw = (s: Shape, i: number) => {
  if (s.t === "text") return <text key={i} x={s.x} y={s.y} fontSize={s.size} fill={s.fill} textAnchor="middle" fontWeight={700}>{s.s}</text>;
  const paint = { fill: s.fill ?? "none", stroke: s.stroke, strokeWidth: s.sw, strokeDasharray: s.dash };
  if (s.t === "rect") return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fillOpacity={s.o} {...paint} />;
  if (s.t === "circle") return <circle key={i} cx={s.x} cy={s.y} r={s.r} {...paint} />;
  return <path key={i} d={s.d} strokeLinejoin="round" {...paint} />;
};

export const FieldView = memo(function FieldView({ diagram, time }: { diagram: Diagram; time?: number }) {
  return (
    <svg viewBox={`0 0 ${sceneWidth} ${sceneHeight(diagram)}`} role="img" aria-label={diagram.caption}>
      {buildScene(diagram, SCREEN, time).map(draw)}
    </svg>
  );
});

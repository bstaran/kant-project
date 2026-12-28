import { cup, type Dimensions } from "./dimensions";

export const angles = { 입체: [32, 26], 정면: [0, 0], 위: [0, 90] } as const;
export type Angle = readonly [number, number];
type Point = [number, number];

function Measure({
  from,
  to,
  label,
  offset,
}: {
  from: Point;
  to: Point;
  label: string;
  offset: Point;
}) {
  const [dx, dy] = offset;
  const x = (from[0] + to[0]) / 2 + dx,
    y = (from[1] + to[1]) / 2 + dy;
  return (
    <g>
      <g stroke="#79685a" strokeWidth="1.4">
        <line
          x1={from[0] + dx * 0.5}
          y1={from[1] + dy * 0.5}
          x2={to[0] + dx * 0.5}
          y2={to[1] + dy * 0.5}
        />
        {[from, to].map(([u, v], i) => (
          <line
            key={i}
            x1={u + dx * 0.34}
            y1={v + dy * 0.34}
            x2={u + dx * 0.66}
            y2={v + dy * 0.66}
          />
        ))}
      </g>
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="19"
        fontWeight="700"
        fill="#42352d"
        stroke="#fffaf4"
        strokeWidth="6"
        paintOrder="stroke"
      >
        {label}
      </text>
    </g>
  );
}

function ReferenceCup({
  pitch,
  scale,
  x,
  bottom,
}: {
  pitch: number;
  scale: number;
  x: number;
  bottom: number;
}) {
  // 윗면 반지름을 50으로 둔 원뿔대의 각 단면을 같은 각도로 투영합니다.
  const unit = (cup.width * scale) / 100;
  const tilt = Math.sin(pitch);
  const height = ((100 * cup.height) / cup.width) * Math.cos(pitch);
  const top = bottom - unit * Math.max(50 * tilt, height + 36 * tilt);
  // 양쪽 외곽선이 단면의 타원과 만나는 접점입니다.
  const tangent = Math.min(1, (14 * tilt) / height);
  const span = Math.sqrt(1 - tangent ** 2);
  const radius = (t: number) => 50 - 14 * t;
  function edge(t: number, direction: number) {
    const r = radius(t);
    const dx = direction * r * span;
    const y = height * t + r * tilt * tangent;
    return `${-dx} ${y} A ${r} ${r * tilt} 0 0 ${direction > 0 ? 0 : 1} ${dx} ${y}`;
  }
  function band(start: number, end: number) {
    return `M ${edge(start, 1)} L ${edge(end, -1)} Z`;
  }
  function surfaceY(u: number, t: number) {
    return height * t + Math.sqrt(radius(t) ** 2 - u ** 2) * tilt;
  }
  const smile = Array.from({ length: 17 }, (_, i) => {
    const u = (i - 8) * 2;
    return [u, surfaceY(u, 0.6 - 0.1 * (u / 16) ** 2)].join(",");
  });
  return (
    <g transform={`translate(${x} ${top}) scale(${unit})`}>
      {span > 0 && (
        <>
          <path d={band(0, 1)} fill="white" stroke="#b88c6c" strokeWidth="2" />
          <path d={band(0.23, 0.75)} fill="#f96a35" />
          <g opacity={Math.max(0, 1 - tangent * 1.5)}>
            {[-17, 17].map((u) => (
              <ellipse
                key={u}
                cx={u}
                cy={surfaceY(u, 0.38)}
                rx="2.6"
                ry={3.5 * Math.cos(pitch)}
                fill="white"
              />
            ))}
            <polyline
              points={smile.join(" ")}
              fill="none"
              stroke="white"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={5 * Math.cos(pitch)}
            />
          </g>
        </>
      )}
      <ellipse rx="50" ry={50 * tilt} fill="#fff3df" stroke="#c77448" strokeWidth="2" />
    </g>
  );
}

// 하나의 투영 좌표계를 상품, 컵라면, 선반에 공통으로 적용합니다.
export default function Drawing({
  size,
  angle,
  shelf,
  over,
  mini = false,
}: {
  size: Dimensions;
  angle: Angle;
  shelf?: Dimensions;
  over?: boolean;
  mini?: boolean;
}) {
  const [yaw, pitch] = angle.map((degrees) => (degrees * Math.PI) / 180);
  const a = Math.cos(yaw),
    b = Math.sin(yaw),
    c = Math.cos(pitch),
    d = Math.sin(pitch);
  const reference = !mini && !shelf;
  const w = Math.max(size.width, shelf?.width ?? 0);
  const h = Math.max(size.height, shelf?.height ?? 0);
  const depth = Math.max(size.depth, shelf?.depth ?? 0);
  const reserve = reference ? cup.width : 0;
  const wide = w * a + depth * b;
  const high = (w * b + depth * a) * d + h * c;
  const totalHeight = reference ? Math.max(high, cup.height * c + cup.depth * d) : high;
  const gutter = reference ? 32 : 0;
  const scale = Math.min(
    (mini ? 520 : 460) / (wide + reserve),
    (mini ? 365 : 298) / totalHeight,
  );
  // 오른쪽 치수선과 긴 소수점 표기가 잘리지 않도록 여백을 둡니다.
  const labelSpace = reference
    ? 52 + Math.max(String(size.height).length, String(size.depth).length) * 6
    : 0;
  const left = Math.max(12, (600 - labelSpace - (wide + reserve) * scale - gutter) / 2);
  const bottom = 222 + (totalHeight * scale) / 2;
  const originX = left + reserve * scale + gutter;
  const point = (x: number, y: number, z: number): Point => [
    originX + (a * x + b * y) * scale,
    bottom - ((b * (w - x) + a * y) * d + c * z) * scale,
  ];
  function corners({ width: x, depth: y, height: z }: Dimensions) {
    return [
      point(0, 0, 0),
      point(x, 0, 0),
      point(x, y, 0),
      point(0, y, 0),
      point(0, 0, z),
      point(x, 0, z),
      point(x, y, z),
      point(0, y, z),
    ];
  }
  const box = corners(size);
  const outline = shelf ? corners(shelf) : null;
  const face = (indices: number[]) => indices.map((i) => box[i].join(",")).join(" ");
  const cupX = left + (reserve * scale) / 2;
  const side = angle[0] > 12;
  return (
    <svg viewBox="0 0 600 456" className="size-drawing" aria-hidden="true">
      {reference && <ReferenceCup x={cupX} bottom={bottom} pitch={pitch} scale={scale} />}
      <g stroke="#267866" strokeWidth={mini ? 4 : 2} strokeLinejoin="round">
        <polygon points={face([0, 1, 2, 3])} fill="#498c7d" opacity=".18" />
        <polygon points={face([0, 1, 5, 4])} fill="#72cbb3" fillOpacity=".92" />
        <polygon points={face([1, 2, 6, 5])} fill="#429d88" fillOpacity=".95" />
        <polygon points={face([4, 5, 6, 7])} fill="#b5eddd" fillOpacity=".94" />
        <polyline
          points={face([0, 3, 2])}
          fill="none"
          opacity=".55"
          strokeDasharray="6 6"
        />
        <line
          x1={box[3][0]}
          y1={box[3][1]}
          x2={box[7][0]}
          y2={box[7][1]}
          opacity=".55"
          strokeDasharray="6 6"
        />
      </g>
      {outline && (
        <g
          fill="none"
          stroke={over ? "#b42318" : "#41362f"}
          strokeWidth="5"
          strokeDasharray="11 8"
        >
          <polygon points={outline.slice(0, 4).join(" ")} />
          <polygon points={outline.slice(4).join(" ")} />
          {outline.slice(0, 4).map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={outline[i + 4][0]} y2={outline[i + 4][1]} />
          ))}
        </g>
      )}
      {reference && (
        <>
          <Measure from={box[0]} to={box[1]} label={`${size.width}`} offset={[0, 40]} />
          {angle[1] < 65 && (
            <Measure from={box[2]} to={box[6]} label={`${size.height}`} offset={[44, 0]} />
          )}
          {(side || angle[1] >= 65) && (
            <Measure
              from={box[1]}
              to={box[2]}
              label={`${size.depth}`}
              offset={side ? [23, 33] : [44, 0]}
            />
          )}
        </>
      )}
    </svg>
  );
}

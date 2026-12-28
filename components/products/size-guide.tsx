export default function SizeGuide() {
  return (
    <svg className="size-guide" viewBox="0 0 210 114" aria-hidden="true">
      <path d="M42 42 79 17h91l-37 25Z" fill="#ffe7b4" />
      <path d="m133 42 37-25v45l-37 25Z" fill="#eeb479" />
      <rect x="42" y="42" width="91" height="45" fill="#ffd194" rx="2" />
      <path
        d="M76 60q11 12 22 0"
        stroke="#aa5a28"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <g className="axis-w">
        <path d="M42 97h91M42 93v8m91-8v8" />
        <text x="87" y="109">
          가로
        </text>
      </g>
      <g className="axis-d">
        <path d="m35 34 36-24M33 31l4 6m32-30 4 6" />
        <text x="35" y="19">
          깊이
        </text>
      </g>
      <g className="axis-h">
        <path d="M181 17v45m-4-45h8m-8 45h8" />
        <text x="197" y="43">
          높이
        </text>
      </g>
    </svg>
  );
}

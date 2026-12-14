import { useId } from 'react';

// A set of miniature diagrams, drawn in the same coordinate system for cards
// and topic overviews. Each uses the current theme's semantic colors.
export default function TopicArt({ topic }: { topic: string }) {
  const id = useId().replaceAll(':', '');
  const blue = 'var(--info)',
    purple = 'var(--feature)',
    green = 'var(--success)',
    amber = 'var(--warning)',
    paper = 'var(--paper-raised)';
  const colors = [blue, purple, green, amber];
  const node = (x: number, y: number, r: number, fill = blue) => (
    <circle cx={x} cy={y} r={r} fill={fill} stroke={paper} strokeWidth="2" />
  );
  const frame = (x: number, y: number, w: number, h: number, c = blue) => (
    <g>
      <rect x={x + 3} y={y + 4} width={w} height={h} rx="5" fill={c} opacity=".16" />
      <rect x={x} y={y} width={w} height={h} rx="5" fill={paper} stroke={c} strokeWidth="2" />
    </g>
  );
  const line = (d: string, color = blue) => <path d={d} stroke={color} strokeWidth="2.8" fill="none" />;
  function art() {
    switch (topic) {
      case 'web-development':
      case 'website-management':
        return (
          <>
            {frame(16, 10, 112, 70, purple)}
            {line('M17 26H127', purple)}
            {[25, 34, 43].map((x, i) => (
              <circle key={x} r="2.5" cx={x} cy="18" fill={colors[i]} />
            ))}
            <path fill={blue} opacity=".15" d="M25 34h49v36H25z" />
            <circle cx="62" cy="43" r="5" fill={amber} />
            <path d="M25 69l18-23 14 16 7-8 10 15Z" fill={green} />
            {line('M84 40h34M84 49h27M84 58h30', blue)}
            {topic === 'website-management' ? (
              <path d="M102 79l3-11 28-28 8 8-28 28Z" fill={amber} stroke={paper} strokeWidth="2" />
            ) : (
              <path d="M101 56l28 14-12 3-5 12Z" fill={purple} stroke={paper} strokeWidth="2" />
            )}
          </>
        );
      case 'typescript':
        return (
          <>
            {frame(14, 10, 116, 70, purple)}
            {line('M24 30h32M24 44h47M24 58h30', blue)}
            {node(97, 46, 24, green)}
            {line('M84 45L94 55L110 37', paper)}
          </>
        );
      case 'php':
        return (
          <>
            {[13, 39, 65].map((y, i) => (
              <g key={y}>
                {frame(18, y, 108, 17, colors[i])}
                {node(29, y + 8, 4, colors[i])}
                {line('M70 ' + (y + 8) + 'h44', colors[i])}
              </g>
            ))}
          </>
        );
      case 'linux':
        return (
          <>
            {frame(10, 8, 124, 73, green)}
            {line('M10 26H134', green)}
            {[20, 29, 38].map((x, i) => (
              <circle key={x} r="2.5" cx={x} cy="17" fill={colors[i]} />
            ))}
            {line('M27 39L42 51L27 63M53 63H74', green)}
            {line('M84 41h30M84 52h19', purple)}
          </>
        );
      case 'react':
        return (
          <>
            {[0, 60, 120].map((angle, i) => (
              <ellipse
                key={i}
                cx="72"
                cy="45"
                rx="46"
                ry="17"
                transform={`rotate(${angle} 72 45)`}
                stroke={colors[i]}
                strokeWidth="2.5"
                fill="none"
              />
            ))}
            {node(72, 45, 8, purple)}
            {node(29, 39, 5)}
            {node(99, 73, 5, green)}
          </>
        );
      case 'java':
      case 'programming-basics':
        return (
          <>
            {line('M72 20V42H24V64M72 42H120V64M72 42V64', purple)}
            {frame(48, 5, 48, 25, purple)}
            {line('M60 18h24', purple)}
            {[24, 72, 120].map((x, i) => (
              <g key={x}>
                {frame(x - 18, 59, 36, 24, colors[i])}
                {node(x, 71, 6, colors[i])}
              </g>
            ))}
          </>
        );
      case 'sql':
      case 'databases':
        return (
          <>
            {[0, 1].map((i) => (
              <g key={i} transform={`translate(${12 + i * 72} ${9 + i * 14})`}>
                {frame(0, 0, 48, 58, colors[i])}
                <rect rx="3" width="48" height="13" fill={colors[i]} />
                {[21, 34, 47].map((y, j) => (
                  <g key={y}>
                    {node(9, y, 4, colors[i])}
                    {line('M18 ' + y + 'h22', i + j === 1 ? green : 'var(--line-strong)')}
                  </g>
                ))}
              </g>
            ))}
            {topic === 'sql' ? (
              <>
                {line('M77 62L94 80', green)}
                <circle
                  cx="67"
                  cy="50"
                  r="16"
                  stroke={green}
                  fill={paper}
                  fillOpacity=".65"
                  strokeWidth="4"
                />
              </>
            ) : (
              line('M60 43H72V57H84M78 51L84 57L78 63', green)
            )}
          </>
        );
      case 'data-science':
      case 'project-management':
        return topic === 'data-science' ? (
          <>
            {[22, 43, 64, 85, 106].map((x, i) => (
              <rect
                key={i}
                x={x}
                y={[56, 42, 52, 25, 15][i]}
                height={[22, 36, 26, 53, 63][i]}
                width="14"
                rx="4"
                fill={colors[i % 4]}
                opacity=".75"
              />
            ))}
            {line('M17 53L49 30L71 39L112 9', purple)}
            {node(49, 30, 5, purple)}
            {node(71, 39, 5, purple)}
            {node(112, 9, 5, purple)}
          </>
        ) : (
          <>
            {frame(8, 9, 128, 72)}
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                {node(20, 22 + i * 15, 5, colors[i])}
                <rect
                  x={30 + i * 17}
                  y={17 + i * 15}
                  width={[42, 35, 57, 44][i]}
                  height="10"
                  rx="4"
                  fill={colors[i]}
                />
              </g>
            ))}
            <path d="M74 5V86" stroke={amber} strokeWidth="2" strokeDasharray="4 3" />
          </>
        );
      case 'cybersecurity':
      case 'software-testing':
        return (
          <>
            {topic === 'cybersecurity' ? (
              <path
                d="M72 5Q55 16 36 17V40Q36 66 72 85Q108 66 108 40V17Q89 16 72 5Z"
                stroke={blue}
                strokeWidth="3"
                fill={paper}
              />
            ) : (
              <>
                {frame(27, 12, 84, 69, purple)}
                {[28, 46, 64].map((y) => (
                  <g key={y}>
                    {node(41, y, 6, green)}
                    {line('M54 ' + y + 'h42', purple)}
                  </g>
                ))}
                <circle cx="101" cy="58" r="24" fill={green} />
              </>
            )}
            {topic === 'cybersecurity'
              ? line('M55 43L68 56L91 30', green)
              : line('M89 59L99 68L114 48', paper)}
          </>
        );
      case 'apis':
        return (
          <>
            {frame(5, 17, 35, 56)}
            {frame(104, 17, 35, 56, purple)}
            {line('M47 31H96L88 24M96 31L88 38')}
            {line('M96 57H47L55 50M47 57L55 64', green)}
            {node(22, 61, 4)}
            {[31, 44, 57].map((y) => (
              <g key={y}>{line('M114 ' + y + 'h15', purple)}</g>
            ))}
          </>
        );
      case 'python':
        return (
          <>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${20 + i * 23} ${11 + i * 24})`}>
                {frame(0, 0, 57, 19, colors[i])}
                {line('M9 9h17M33 9h12', colors[i])}
              </g>
            ))}
            {line('M28 37V68H53L47 62M53 68L47 74', amber)}
          </>
        );
      default:
        return (
          <>
            {frame(12, 9, 120, 70, blue)}
            {line('M39 28L21 44L39 60M102 28L120 44L102 60', purple)}
            {line('M81 21L62 68', green)}
            {node(71, 45, 6, amber)}
          </>
        );
    }
  }
  return (
    <svg
      viewBox="0 0 144 90"
      width="144"
      height="90"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={id} x2="1" y2="1">
          <stop stopColor={blue} stopOpacity=".14" />
          <stop offset="1" stopColor={purple} stopOpacity=".025" />
        </linearGradient>
      </defs>
      <ellipse cx="72" cy="46" rx="70" ry="41" fill={`url(#${id})`} />
      {art()}
    </svg>
  );
}

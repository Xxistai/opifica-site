/**
 * OPIFICA brand lockup — official artwork supplied by the brand team.
 *
 * Geometry is taken verbatim from the delivered brand files:
 *   OPIFICA_Primary_*  (mark + wordmark lockup, viewBox 0 0 1130 250)
 *   OPIFICA_Primary_Faceted_On_Dark (faceted bezel mark variant)
 * Source SVGs are preserved in public/assets/brand/.
 *
 * All flat variants use a single ink colour, so components render with
 * `currentColor` — set the brand colour on the parent:
 *   on dark  → #F3EEE4 (ivory)   on light → #070707   champagne → #C6A36A
 */

const MARK_PATH =
  "M 72,0 L 168,0 L 240,63 L 240,187 L 168,250 L 72,250 L 0,187 L 0,63 Z M 202 125 A 82 82 0 1 0 38 125 A 82 82 0 1 0 202 125 Z";

/** Faceted bezel variant — exact facet tones from OPIFICA_Primary_Faceted_On_Dark. */
const FACETS: Array<[string, string]> = [
  ["M 72 0 L 168 0 L 149.7 48.0 A 82 82 0 0 0 90.3 48.0 Z", "#F5F0E7"],
  ["M 168 0 L 240 63 L 193.0 87.4 A 82 82 0 0 0 149.7 48.0 Z", "#EBE3D7"],
  ["M 240 63 L 240 187 L 193.0 162.6 A 82 82 0 0 0 193.0 87.4 Z", "#F7F3EB"],
  ["M 240 187 L 168 250 L 149.7 202.0 A 82 82 0 0 0 193.0 162.6 Z", "#E8E0D4"],
  ["M 168 250 L 72 250 L 90.3 202.0 A 82 82 0 0 0 149.7 202.0 Z", "#F2ECE2"],
  ["M 72 250 L 0 187 L 47.0 162.6 A 82 82 0 0 0 90.3 202.0 Z", "#FAF6EF"],
  ["M 0 187 L 0 63 L 47.0 87.4 A 82 82 0 0 0 47.0 162.6 Z", "#ECE4D9"],
  ["M 0 63 L 72 0 L 90.3 48.0 A 82 82 0 0 0 47.0 87.4 Z", "#F6F1E8"],
];

function LockupText() {
  return (
    <g transform="translate(310 70.5)" fill="currentColor">
      <path
        d="M55 2 A53 52.5 0 1 0 55 107 A53 52.5 0 1 0 55 2 Z M55 14 A41 40.5 0 1 1 55 95 A41 40.5 0 1 1 55 14 Z"
        fillRule="evenodd"
      />
      <path
        d="M144 2 H184 C207 2 221 14 221 32 C221 50 207 62 185 62 H157 V106 H144 Z M157 14 V50 H184 C199 50 208 43 208 32 C208 21 199 14 184 14 Z"
        fillRule="evenodd"
      />
      <rect x="259" y="2" width="13" height="104" />
      <path d="M318 2 H382 V15 H331 V51 H369 V64 H331 V106 H318 Z" />
      <rect x="417" y="3" width="13" height="103" />
      <path
        d="M544 16.8 A45 52.5 0 1 0 544 92.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="12.5"
        strokeLinecap="butt"
      />
      <path d="M583 106 L626 2 H640 L679 106 H665 L633 20 L598 106 Z" />
      <circle cx="707.5" cy="98.5" r="8.5" />
      <path
        d="M761.5 45 A31 31 0 1 0 761.5 107 A31 31 0 1 0 761.5 45 Z M761.5 56 A20 20 0 1 1 761.5 96 A20 20 0 1 1 761.5 56 Z"
        fillRule="evenodd"
      />
      <rect x="781" y="45" width="11" height="62" />
      <circle cx="810.5" cy="29.5" r="7.5" />
      <rect x="806" y="46" width="10" height="60" />
    </g>
  );
}

export function Mark({
  className,
  title,
  faceted = false,
}: {
  className?: string;
  title?: string;
  faceted?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 240 250"
      className={className}
      role="img"
      aria-label={title ?? "OPIFICA mark"}
    >
      {faceted ? (
        FACETS.map(([d, fill]) => <path key={d} d={d} fill={fill} />)
      ) : (
        <path d={MARK_PATH} fill="currentColor" fillRule="evenodd" />
      )}
    </svg>
  );
}

export function Wordmark({
  className,
  faceted = false,
}: {
  className?: string;
  faceted?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 1130 250"
      className={`h-[26px] w-auto ${className ?? ""}`}
      role="img"
      aria-label="OPIFICA.ai"
    >
      {faceted ? (
        FACETS.map(([d, fill]) => <path key={d} d={d} fill={fill} />)
      ) : (
        <path d={MARK_PATH} fill="currentColor" fillRule="evenodd" />
      )}
      <LockupText />
    </svg>
  );
}

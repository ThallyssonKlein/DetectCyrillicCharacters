import { ImageResponse } from "next/og";
import { SITE_TITLE } from "#lib/siteMetadata.ts";

const CYRILLIC_A = String.fromCodePoint(0x0430);
const REAL_ADDRESS = "apple.com";
const LOOKALIKE_ADDRESS = `${CYRILLIC_A}pple.com`;

const COLOR_BACKGROUND = "#0f1420";
const COLOR_TEXT = "#f2f4f8";
const COLOR_MUTED = "#9aa4b5";
const COLOR_REAL = "#4ade80";
const COLOR_LOOKALIKE = "#f87171";
const COLOR_CARD = "#1a2233";

const FONT_SIZE_TITLE = 80;
const FONT_SIZE_ADDRESS = 64;
const FONT_SIZE_LABEL = 28;
const SPACE_SMALL = 12;
const SPACE_MEDIUM = 24;
const SPACE_LARGE = 48;
const RADIUS_CARD = 16;

export const alt = `${SITE_TITLE}: compare a real address with a lookalike that uses a Cyrillic letter`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={styles.canvas}>
        <div style={styles.title}>{SITE_TITLE}</div>
        <div style={styles.row}>
          <AddressCard label="Real" address={REAL_ADDRESS} color={COLOR_REAL} />
          <AddressCard label="Lookalike" address={LOOKALIKE_ADDRESS} color={COLOR_LOOKALIKE} />
        </div>
      </div>
    ),
    { ...size },
  );
}

interface AddressCardProps {
  label: string;
  address: string;
  color: string;
}

function AddressCard({ label, address, color }: AddressCardProps) {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.label, color }}>{label}</div>
      <div style={styles.address}>{address}</div>
    </div>
  );
}

const styles = {
  canvas: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACE_LARGE,
    background: COLOR_BACKGROUND,
    color: COLOR_TEXT,
  },
  title: { display: "flex", fontSize: FONT_SIZE_TITLE, fontWeight: 700 },
  row: { display: "flex", gap: SPACE_MEDIUM },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: SPACE_SMALL,
    padding: SPACE_LARGE,
    background: COLOR_CARD,
    borderRadius: RADIUS_CARD,
  },
  label: { display: "flex", fontSize: FONT_SIZE_LABEL, color: COLOR_MUTED },
  address: { display: "flex", fontSize: FONT_SIZE_ADDRESS },
} as const;

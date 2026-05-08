# Network Traffic Monitor Dashboard — Design Brief

## Tone & Differentiation
Dark cybersecurity/terminal-hacker aesthetic. Retro-cyberpunk professional SOC interface. Protocol color-coding wired into every data element. Live packet stream with anomaly alerts. Grid-based layout with terminal authenticity.

## Palette (OKLCH)
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| **background** | — | `0.08 0 0` (deep navy/black) | Page base |
| **foreground** | — | `0.95 0 0` (near-white) | Primary text |
| **card** | — | `0.12 0 0` (card darker) | Data containers |
| **primary** (TCP) | — | `0 1 0` (neon electric green) | Active state, protocol indicator |
| **chart-1** (TCP alt) | — | `0 1 255` (bright cyan) | Accent, TCP protocol |
| **chart-2** (UDP) | — | `0.7 0.2 150` (cyber magenta) | UDP protocol highlight |
| **chart-3** (ICMP) | — | `0.75 0.25 60` (warning yellow) | ICMP anomaly |
| **destructive** | — | `0.65 0.25 16` (alert red) | Anomaly feeds, critical alerts |
| **border** | — | `0.18 0.05 255` (subtle cyan) | Grid lines, dividers |

## Typography
| Layer | Font | Size | Weight | Usage |
|-------|------|------|--------|-------|
| **Display** | General Sans | 24–32px | 600–700 | Header title, section headers |
| **Body** | General Sans | 14–16px | 400–500 | UI labels, form text |
| **Mono** | JetBrains Mono | 12–14px | 400 | Packet data, IP addresses, hex |

## Structural Zones
| Zone | Background | Treatment | Height/Spacing |
|------|-----------|-----------|----------------|
| **Header** | Card darker (`0.12 0 0`) | Top cyan border glow, live pulse indicator | `64px` padding `1rem` |
| **Controls** | Card darker | Protocol filter buttons, grid row | `56px` |
| **Main Content** | Background base | Live packet table (color-coded rows), chart area | Flex grow |
| **Sidebar/Stats** | Background base | Top talkers, stats grid, monospace values | `280px` width |
| **Alert Feed** | Destructive bg layer | Red border glow, stack bottom-to-top | Scrollable `200px` max |

## Component Patterns
- **Buttons**: `bg-primary text-primary-foreground`, `12px` radius, cyan glow on hover
- **Tables**: Monospace rows, `border-l-4` protocol accent, alternate `bg-muted/10`
- **Cards**: `border border-cyan-500/50`, subtle glow shadow, `8px` radius
- **Alerts**: Red `bg-destructive/10`, `border-l-4 border-l-destructive`, monospace
- **Badges**: Inline `px-2 py-1`, `4px` radius, protocol-matched color

## Motion & Micro-interaction
- **Pulse**: Live status indicator, `pulse-live` (2s cycle, glow fade)
- **Flicker**: Optional anomaly alert attention-grab (3s cycle, 80% opacity dip)
- **Transitions**: All interactive `150ms ease-out`, no bounce
- **Hover**: Primary elements brighten chroma, box-shadow glow expands

## Constraints
- **No default shadows**: All shadows are glows—`glow-cyan`, `glow-red`, etc.
- **No rounded corners >8px**: Terminal aesthetic demands sharpness
- **Monospace mandatory** for IP addresses, ports, timestamps, hex payloads
- **Cyan dominant**: Used for TCP rows, borders, live indicators; electric green for active state
- **Red sparingly**: Reserved for anomalies, critical alerts only
- **Grid-aligned spacing**: 4px, 8px, 16px, 24px rhythm

## Signature Detail
**Scanline overlay**: Subtle horizontal green stripes (2px on/off) at `0.02` opacity layered over content zones — reinforces terminal authenticity without reducing readability. Combined with cyan border glows on key sections creates retro-cyberpunk atmosphere.

## Accessibility & Performance
- High contrast: All text on background meets WCAG AA+ (L diff >0.7)
- Glow effects use subtle box-shadow, not blur filters
- Animations respect `prefers-reduced-motion`
- Monospace font substitution: JetBrains Mono → Courier New fallback

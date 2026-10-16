---
name: Heavy Rail Industrial Utility
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#5c403c'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#916f6b'
  outline-variant: '#e6bdb8'
  surface-tint: '#bf0715'
  primary: '#b70011'
  on-primary: '#ffffff'
  primary-container: '#dc2626'
  on-primary-container: '#fff6f5'
  inverse-primary: '#ffb4ab'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#005e90'
  on-tertiary: '#ffffff'
  tertiary-container: '#0078b6'
  on-tertiary-container: '#f5f8ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad6'
  primary-fixed-dim: '#ffb4ab'
  on-primary-fixed: '#410002'
  on-primary-fixed-variant: '#93000b'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#cce5ff'
  tertiary-fixed-dim: '#93ccff'
  on-tertiary-fixed: '#001d31'
  on-tertiary-fixed-variant: '#004b73'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.05em
  mono-data:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-lg: 1.5rem
  margin: 1rem
  margin-lg: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1.25rem
  space-xl: 2rem
---

## Brand & Style

This design system delivers an industrial-grade enterprise utility platform designed to replace legacy Excel workbooks, VBA macros, and ad-hoc paper tracking across rail maintenance facilities, heavy locomotive workshops, and operations headquarters. The design philosophy is rooted in utilitarian functionalism, clarity under stress, and immediate operational legibility.

### Core Character & Purpose
- **Mission-Critical Utility:** The interface is built for technicians wearing PPE under warehouse fluorescent lights, yard foremen reviewing track manifests, and procurement engineers processing complex rolling-stock bill-of-materials.
- **Ergonomic Simplicity:** Low cognitive load, zero superfluous ornamentation, instant scanability, and predictable layouts across high-density data tables and equipment service orders.
- **Tone:** Resilient, exact, authoritative, and direct. The visual tone mirrors heavy industrial manufacturing—structured, unyielding, and precise.

## Colors

The color palette directly inherits the rolling stock corporate red accent while balancing dense enterprise workflows on a high-legibility crisp light substrate.

### Functional Roles
- **Primary (`#dc2626` / `#b91c1c` hover):** Reserved exclusively for key interactive triggers—primary actions, status flags requiring immediate shop floor attention, critical equipment dispatch calls, and active navigation indicators. Never used for decorative washes or large backgrounds.
- **Secondary (`#0f172a` / `#1e293b`):** Deep industrial slate and charcoal. Governs primary typographic hierarchy, top-level system frame headers, and high-emphasis data points.
- **Tertiary (`#0284c7`):** Precision engineering blue, applied to linked serial numbers, locomotive mechanical telemetry readouts, schematic view toggles, and secondary system information.
- **Neutral Surface Palette:**
  - Canvas background: `#f8fafc` (Slate 50)
  - Card & Container surface: `#ffffff` (Pure White)
  - Structural borders: `#e2e8f0` (Slate 200)
  - Subtle table dividers: `#f1f5f9` (Slate 100)
  - Body text: `#334155` (Slate 700)
  - Muted labels & units: `#64748b` (Slate 500)
- **Status Accents:**
  - Active / Certified: Emerald (`#16a34a`)
  - Scheduled Maintenance / Hold: Amber (`#d97706`)
  - Defect / Out of Service: Red (`#dc2626`)
  - Neutral Staged: Slate (`#475569`)

## Typography

The typographic hierarchy pairs the bold, industrial personality of **Space Grotesk** for module headers and key operational statistics with the neutral, tabular legibility of **Inter** for dense grids, data inputs, and system tables.

### Typographic Rules
- **Numerical & Monospace Alignment:** All numeric values in tables, serial IDs (e.g., Locomotive Road Numbers, AAR Wheelset Classifications, Work Order IDs) must enforce tabular lining numbers (`font-variant-numeric: tabular-nums`) to preserve column alignment.
- **Section Headers & Metric Displays:** Use Space Grotesk in 600 or 700 weight with tight tracking.
- **Field Labels:** Form labels and column descriptors use uppercase or capitalized `label-md` and `label-sm` with letter spacing to distinguish metadata from content.

## Layout & Spacing

The layout model is built around high-density operational throughput. Content follows a structured 12-column fluid grid designed to display multi-pane maintenance records, master-detail sidebars, and wide-format equipment manifests without unnecessary dead space.

### Responsive Behavior
- **Desktop (1280px+):** Fixed 260px collapsible operational navigation sidebar, with 12-column responsive workspace area, `margin-lg` (2rem) outer margin, and 1.5rem gutters. Suitable for multi-table inspection logs and side-by-side work order breakdowns.
- **Tablet / Rugged Shop Tablets (768px – 1279px):** Sidebar collapses to persistent icon rail; grid condenses to 6-column reflow; gutters scale to 1rem. Modals and drawers switch to full-width sheets for touch inputs.
- **Mobile (Shop Floor Handhelds, < 768px):** Single-column stack with sticky action headers, full-width data rows, and horizontally scrollable data grids. Outer margin stays at `margin` (1rem).

## Elevation & Depth

This system intentionally relies on crisp structural borders (`#e2e8f0`) and subtle tonal surfaces rather than heavy blur shadows or artificial lighting metaphors. The goal is daylight visibility and clean rendering across lower-spec terminal screens.

### Elevation Levels
- **Layer 0 (Base Canvas):** `#f8fafc` background. Serves as the foundation for the entire application canvas.
- **Layer 1 (Card & Row Surfaces):** Pure `#ffffff` surface with a crisp `1px solid #e2e8f0` border. No drop shadows in standard rest state.
- **Layer 2 (Interactive Floating Elements):** Dropdown menus, popover tooltips, and floating filter bars utilize a flat white surface, `1px solid #cbd5e1`, and a shallow utility shadow: `0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)`.
- **Layer 3 (Modals & Confirmation Drawers):** Backdrop tinted with `#0f172a` at 40% opacity; card container framed with 1px slate border and `0 20px 25px -5px rgba(15, 23, 42, 0.15)`.

## Shapes

The design system enforces a soft architectural radius (`roundedness: 1`, 4px default). This compact corner radius maximizes internal container space, keeps data table headers sharp and aligned, and reflects an engineered, manufacturing-grade aesthetic.

### Corner Rules
- **Buttons, Form Inputs, Badges, Tabs:** 4px (`0.25rem`).
- **Cards, Panels, Modals:** 8px (`rounded-lg` / `0.5rem`).
- **Interactive Toggles & Round Status Indicators:** Full circular (`rounded-full`) exclusively for visual telemetry dots and avatar rings.

## Components

### Buttons & Action Bars
- **Primary Action:** Solid `#dc2626` background, `#ffffff` text, 4px border radius, 0 1px 2px rgba(0,0,0,0.05). Hover: `#b91c1c`. Active: `#991b1b`. Focused: 2px ring offset with `#dc2626`.
- **Secondary / Utility Action:** Pure white background, `1px solid #cbd5e1`, `#1e293b` text. Hover: `#f8fafc` with `#94a3b8` border.
- **Destructive Action:** `#ffffff` surface with `1px solid #ef4444` border and `#b91c1c` text.
- **Sizing:** Compact 36px height for data toolbar buttons; standard 40px height for primary forms.

### Data Tables & Manifests
- **Header Row:** Background `#f1f5f9`, border-bottom `1px solid #cbd5e1`, uppercase labels in `label-sm` (`#475569`).
- **Row Styling:** 40px row height in compact mode, 48px in default mode. Pure white background alternating with `#fafaf9` hover state. Border-bottom `1px solid #e2e8f0`.
- **Numeric Cells:** Right-aligned with tabular font alignment.
- **Status Cells:** Integrated compact status pill badges.

### Status Badges & Chips
- **Engineering Status Indicators:** Height 22px, padding 2px 8px, font-size 11px, font-weight 600, uppercase tracking.
- **Complete / Approved:** `#dcfce7` background, `#15803d` border and text.
- **In Shop / Active Work:** `#fef3c7` background, `#b45309` border and text.
- **Awaiting Parts / Hold:** `#fee2e2` background, `#b91c1c` border and text.
- **Draft / Staged:** `#f1f5f9` background, `#475569` border and text.

### Form Inputs & Search Fields
- **Container:** Pure `#ffffff` background, `1px solid #cbd5e1`, 4px radius. 38px standard height.
- **Focus State:** `border-color: #dc2626`, box-shadow `0 0 0 1px #dc2626`.
- **Labels:** Persistent top-aligned `label-md` in `#1e293b` with a required red asterisk indicator when mandatory.

### Work Order & Asset Cards
- **Construction:** 1px solid `#e2e8f0` perimeter, 8px radius, white surface.
- **Card Header:** Distinct border-bottom dividing header from body content; includes asset ID in bold Space Grotesk alongside a status badge.
- **Key-Value Pairs:** Arranged in clean 2-column or 4-column subgrids with `#64748b` uppercase descriptor above a `#0f172a` 14px bold value.
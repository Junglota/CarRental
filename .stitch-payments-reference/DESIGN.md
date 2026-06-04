---
name: Technical Precision
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c1c6d7'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8b90a0'
  outline-variant: '#414754'
  surface-tint: '#aec6ff'
  primary: '#aec6ff'
  on-primary: '#002e6b'
  primary-container: '#0070f3'
  on-primary-container: '#ffffff'
  inverse-primary: '#0059c5'
  secondary: '#c7c6c6'
  on-secondary: '#303031'
  secondary-container: '#464747'
  on-secondary-container: '#b6b5b5'
  tertiary: '#ffb596'
  on-tertiary: '#581e00'
  tertiary-container: '#ca4e00'
  on-tertiary-container: '#fffeff'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#aec6ff'
  on-primary-fixed: '#001a43'
  on-primary-fixed-variant: '#004397'
  secondary-fixed: '#e3e2e2'
  secondary-fixed-dim: '#c7c6c6'
  on-secondary-fixed: '#1b1c1c'
  on-secondary-fixed-variant: '#464747'
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#ffb596'
  on-tertiary-fixed: '#360f00'
  on-tertiary-fixed-variant: '#7d2d00'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-h1:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-h1-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-h2:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0em
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
  data-mono:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1'
    letterSpacing: -0.02em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 32px
  gutter: 24px
  sidebar-width: 260px
  sidebar-collapsed: 72px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
This design system is built for high-performance administrative environments where clarity, speed, and reliability are paramount. It draws inspiration from the modern "Linear/Vercel" aesthetic—prioritizing function through extreme minimalism, intentional whitespace, and a high-contrast palette.

The brand personality is **Technical, Sophisticated, and Efficient**. It avoids decorative flourishes in favor of structural integrity. The emotional response should be one of complete control and professional calm, even when managing complex fleet logistics. The style is **Minimalist / Corporate Modern**, utilizing thin borders and tonal layering rather than heavy shadows to define hierarchy.

## Colors
The palette is rooted in a "Deep Tech" spectrum. It utilizes a primary **Electric Blue** for critical actions and brand presence, set against a monochromatic scale of deep blacks and slate grays.

- **Primary:** Electric Blue (#0070F3) for primary CTAs and active states.
- **Surface (Dark Mode):** Base background is #0A0A0A. Tier 1 surfaces (cards) use #171717. Tier 2 surfaces (modals/popovers) use #262626.
- **Surface (Light Mode):** Base background is #FFFFFF. Tier 1 surfaces use #F9F9F9. Tier 2 surfaces use #F0F0F0.
- **Border:** High-precision #262626 (dark) or #E5E5E5 (light) for subtle containment.
- **Success/Warning/Error:** Use specialized semantic tones: Emerald (#10B981), Amber (#F59E0B), and Crimson (#EF4444).

## Typography
The system uses **Inter** for all UI elements to ensure maximum legibility and a neutral, professional tone. To emphasize the technical nature of a car rental administrative system (license plates, VIN numbers, pricing), **JetBrains Mono** is introduced for tabular data and specific identifiers.

Headlines use tight tracking (letter-spacing) to feel "engineered" and impactful. Body text is optimized for long-form readability with generous line heights. All labels should be clear and concise, often utilizing semi-bold weights to stand out against background surfaces.

## Layout & Spacing
The design system employs a **Fluid Grid** model with fixed-width sidebar navigation. It relies on an 8px base unit system to ensure mathematical harmony across all components.

- **Desktop:** 12-column grid, 24px gutters, 32px outer margins. Sidebar is fixed at 260px.
- **Tablet:** 8-column grid, 16px gutters, 24px outer margins. Sidebar collapses to icons-only (72px).
- **Mobile:** 4-column grid, 12px gutters, 16px outer margins. Sidebar moves to a bottom navigation or hidden drawer.

Spacing follows a "Stack" philosophy: use 8px for internal component elements, 16px for group relationships, and 32px+ for section breaks. This generous whitespace is critical to maintaining the premium, minimalist feel.

## Elevation & Depth
This design system rejects heavy shadows in favor of **Tonal Layers** and **Low-Contrast Outlines**. Depth is communicated through surface color shifts rather than physical distance.

1.  **Base (Level 0):** The app canvas.
2.  **Surface (Level 1):** Main content cards. These use a 1px solid border (#262626 in dark mode) and a slightly lighter fill than the base.
3.  **Overlay (Level 2):** Modals and dropdowns. These feature a subtle, diffused ambient shadow (0px 8px 24px rgba(0,0,0,0.5)) and a backdrop blur (12px) to separate them from the work surface.
4.  **Interactive:** Buttons and active inputs use a subtle inner glow or "ring" effect when focused, rather than traditional drop shadows.

## Shapes
The shape language is **Soft (0.25rem / 4px - 8px)**. This choice strikes a balance between the clinical sharp edges of pure brutalism and the overly friendly "bubbly" feel of consumer apps. 

- **Standard Elements:** 4px radius (Checkboxes, Inputs, Small Buttons).
- **Containers:** 8px radius (Cards, Modals, Section Wrappers).
- **Interactive Accents:** Active state indicators use a 2px vertical bar or a subtle rounded underline.

## Components

### Buttons
- **Primary:** Solid Electric Blue with white text. No gradient. 8px padding (y) / 16px (x).
- **Secondary:** Transparent background with a 1px border.
- **Ghost:** No border or background until hover. Used for utility actions.

### Cards
- Clean, 1px border. No drop shadow.
- Title sections separated by a thin horizontal hair-line.
- Use 24px internal padding for a spacious, high-end feel.

### Data Tables
- Header: All-caps, 12px Inter, semi-bold, muted color.
- Row Height: 56px for readability.
- Row Hover: Subtle background tint change.
- Monospaced font for price columns and ID numbers.

### Form Fields
- Inputs: 1px border, 4px radius. 
- Focus State: Border color changes to Electric Blue with a subtle 2px outer glow (ring) of the same color at 20% opacity.
- Floating labels or strictly aligned left-side labels for administrative speed.

### Sidebar
- Collapsible design.
- Active state: Subtle background highlight + 2px vertical "pill" on the left edge.
- Icons: Linear, 20px, consistent stroke weight (1.5px).

### Data Visualization
- Charts: Use the Electric Blue as the primary line/bar color.
- Grid lines: Very faint (10% opacity).
- Tooltips: Tier 2 surface styling (dark gray background, backdrop blur).
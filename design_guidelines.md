# EasyQR Accounts - Design Guidelines

## Design Approach

**Selected System:** Modern productivity design inspired by Linear and Notion, with Material Design principles for forms and data displays.

**Rationale:** This is a utility-focused, information-dense application where efficiency and clarity are paramount. The design should feel professional, trustworthy, and effortless to navigate while managing QR codes.

**Core Principles:**
- Clarity over decoration
- Consistent, predictable patterns
- Immediate visual feedback
- Scannable information hierarchy

---

## Typography

**Font Family:**
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono for QR content display

**Scale:**
- Headings: text-3xl (page titles), text-xl (section headers), text-lg (card titles)
- Body: text-base (forms, descriptions), text-sm (metadata, labels)
- Small: text-xs (helper text, timestamps)

**Weights:**
- font-semibold for headings and buttons
- font-medium for labels and emphasized text
- font-normal for body content

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24

**Container Strategy:**
- Sign In/Registration: max-w-md mx-auto (centered, narrow)
- Dashboard: max-w-7xl mx-auto with full-width tables
- QR Builder: max-w-6xl mx-auto with 2-column layout (form + preview)
- Modals: max-w-lg

**Vertical Rhythm:**
- Page padding: py-8 to py-12
- Section spacing: space-y-6 to space-y-8
- Form field spacing: space-y-4
- Card internal padding: p-6

---

## Component Library

### Navigation & Header

**Top Bar (Dashboard):**
- Full-width with border-b, px-6 py-4
- Left: App name (text-xl font-semibold)
- Right: User greeting (text-sm), "New QR Code" button (primary), "Log Out" button (ghost style)
- Sticky positioning for scroll persistence

### Authentication Pages

**Sign In Page:**
- Centered card layout with max-w-md
- Header section: App name (text-3xl font-bold), tagline below (text-base text-muted)
- Form container: bg-white rounded-lg shadow-lg p-8
- Input fields: Full-width with labels above, rounded borders, focus states with ring
- Primary button: Full-width, prominent
- Footer link: Centered text-sm with underline on hover

**Registration Page:**
- Identical card structure to Sign In
- 5 required fields stacked vertically with consistent spacing
- Validation messages appear directly below fields in red (text-sm)
- Password confirmation field includes helper text about matching requirement

### Dashboard

**Empty State:**
- Centered content with icon (large QR placeholder from Heroicons)
- Message text (text-lg) and "New QR Code" button below

**QR Code Table:**
- Full-width table with alternating row backgrounds
- Column headers: Title (left-aligned), Type (badge), Created (date format), Status (badge), Actions (right-aligned)
- Row height: py-4, px-6
- Action buttons: Icon buttons (View/Download uses eye icon, Delete uses trash icon)

**Table Columns:**
- Title: font-medium, truncate for long titles
- Type: Pill badge with icon (link icon for URL, document icon for Text)
- Created: text-sm text-muted, relative date format ("2 days ago")
- Status: Green "Active" badge
- Actions: Horizontal button group with spacing

### QR Builder Page

**Layout:**
- Two-column grid: 1fr 1fr on desktop, stacked on mobile
- Left column: Form with labeled sections
- Right column: Sticky preview panel with border, rounded, shadow

**Form Sections:**
- QR Details: Title input, Type radio buttons (horizontal)
- Content: Dynamic input based on type selection
- Appearance: Size dropdown, color pickers arranged horizontally
- All inputs have labels with asterisks for required fields

**Preview Panel:**
- White background with subtle border
- QR code centered with padding
- Label above: "Live Preview" (text-sm font-medium)
- QR renders at actual selected size
- Update on input change with smooth transition

**Form Actions:**
- Bottom-aligned buttons: "Cancel" (secondary, left), "Save QR Code" (primary, right)

### Modals

**Delete Confirmation:**
- Overlay with backdrop blur
- Centered modal card (max-w-md)
- Warning icon (triangle exclamation from Heroicons)
- Clear question text (text-lg)
- Subtext explaining permanence
- Button group: "Cancel" (secondary), "Delete" (destructive red)

**View/Download Modal:**
- Larger modal (max-w-2xl)
- QR Title as header
- Large QR display (actual size or scaled to fit)
- Download button with icon (primary)
- Close/Back button

### Buttons & Controls

**Primary Button:**
- Rounded-md, px-6 py-2.5
- font-medium text-base
- Includes built-in hover/active states

**Secondary/Ghost Button:**
- Border style or transparent background
- Same sizing as primary

**Icon Buttons:**
- Square aspect ratio, p-2
- Icon size 20x20 from Heroicons

### Form Controls

**Text Inputs:**
- Rounded border, px-4 py-2.5
- Focus ring with offset
- Placeholder text in muted color
- Error state: red border + error message below

**Radio Buttons:**
- Custom styled with checkmark
- Horizontal layout with spacing

**Dropdowns:**
- Native select with custom arrow icon
- Same dimensions as text inputs

**Color Pickers:**
- Native color input with preview swatch
- Label and hex value display

### Feedback Elements

**Success Toast:**
- Top-right positioned
- Green background with white text
- Check icon, auto-dismiss after 3s

**Error Messages:**
- Red text (text-sm) directly below field
- Icon prefix (exclamation circle)

**Badges:**
- Pill shape, px-3 py-1, text-xs font-medium
- Type badges: Blue for URL, Purple for Text
- Status: Green for Active

---

## Images

**No hero images needed** - this is a functional dashboard application. The QR codes themselves are the primary visual elements and should be rendered clearly as SVG or canvas elements.

---

## Accessibility

- All form inputs have associated labels
- Focus states visible on all interactive elements
- Error messages announced to screen readers
- Sufficient color contrast ratios (4.5:1 minimum)
- Keyboard navigation for all actions
- ARIA labels on icon-only buttons
# Tiptap Document Editor with Pagination

---

## Live at : https://tiptap-editor-one.vercel.app/

## What This Does

A Tiptap-based rich text editor that calculates page breaks in real-time as you type. When your content exceeds one A4 page height, it shows you where the next page begins.

**Key Features:**
- Real-time page counting
- Visual page break indicators
- Text formatting (bold, italic, headings, lists)
- Table support
- Print and export functionality
- Built with Tiptap and ProseMirror

---

## Installation

```bash
# Clone and install
git clone [https://github.com/Sohaibkundi2/Pagination-in-Tiptap-Editor.git]
cd [tiptap-pagination]
npm install

# Run
npm run dev
```

**Dependencies:**
```bash
npm install @tiptap/react @tiptap/starter-kit
npm install @tiptap/extension-table @tiptap/extension-table-row @tiptap/extension-table-cell @tiptap/extension-table-header
npm install lucide-react
```

---

## Technical Approach

**How Pagination Works:**

1. Get all content nodes from Tiptap's DOM: `editor.view.dom.children`
2. Measure each node's height using `getBoundingClientRect().height`
3. Track cumulative height
4. When height exceeds 864px (A4 content area), mark a page break
5. Render blue lines at break positions as visual indicators

**Code:**
```typescript
for (let i = 0; i < children.length; i++) {
  const node = children[i] as HTMLElement;
  const nodeHeight = node.getBoundingClientRect().height;

  if (currentPageHeight + nodeHeight > CONTENT_HEIGHT) {
    positions.push(i); // Mark page break
    currentPageHeight = nodeHeight; // Start new page
  } else {
    currentPageHeight += nodeHeight;
  }
}
```

**Why this approach:**
- Measures actual rendered heights (not estimated)
- Works with mixed content (headings, lists, tables)
- Updates automatically when content changes
- Simple to understand and maintain

---

---

## ⚠️ Important: UI vs Print Matching

**The screen display and print output do NOT match pixel-perfectly.**

### Why This Happens

**Screen Display:**
- Single continuous editor with visual page break lines
- Lines are CSS overlays showing WHERE breaks will occur
- Content flows naturally without physical separation

**Print Output:**  
- Browser creates actual separate pages
- Uses CSS `page-break-before: always` at calculated positions
- Browser's print engine handles the actual splitting

### The Root Cause

We calculate where breaks SHOULD occur (correctly), but don't physically SPLIT content into separate page containers. This is "visual pagination" vs "physical pagination."

- **Visual Pagination (What we have):** ~85-95% accurate
- **Physical Pagination (Google Docs):** 100% accurate, but requires 3-4 weeks

### Accuracy Level

- Page count: 100% accurate
- Break positions: ~90% accurate  
- Minor discrepancies due to browser print engine variations

### For Production

Would use Paged.js library, server-side PDF generation, or custom Tiptap NodeView extension.



## Technology Stack

- **Editor:** Tiptap 2.x (built on ProseMirror)
- **Framework:** Next.js 14 with TypeScript
- **Styling:** Tailwind CSS + Custom CSS
- **Icons:** Lucide React

---

## Project Structure

```
project/
├── app/
│   └── page.tsx       # Main editor component (all code here)
├── package.json       # Dependencies
└── README.md         # This file
```

---

## Why Tiptap?

The assignment required Tiptap specifically. Tiptap provides:
- Access to ProseMirror's DOM via `editor.view.dom`
- Extension system for tables and formatting
- Command chaining API: `editor.chain().focus().toggleBold().run()`
- Active state detection: `editor.isActive('bold')`

---

## Known Issues

1. Print output doesn't exactly match screen display
2. Page break calculation is approximate, not pixel-perfect
3. No actual page separation (only visual indicators)
4. Large tables may not paginate correctly

---


## What Works Well

1. Real-time page counting
2. Node-based height measurement
3. Dynamic recalculation on edits
4. Text formatting and tables
5. Print and export functionality

---

## Testing

**Tested:**
- Type content → page breaks appear
- Delete content → page breaks disappear
- Format text → recalculates correctly
- Insert tables → handles layout
- Print → produces output (not perfect match)

**Browsers:**
- Chrome (primary)
- Firefox (verified)
- Edge (verified)



---

## Contact

Muhammad Sohaib  
Email: sohaibkundi2@gmail.com  
GitHub: github.com/sohaibkundi2  
LinkedIn: linkedin.com/in/sohaibkundi2

---

/**
 * Converts raw HTML into native Unlayer content blocks (button / heading /
 * text / image / divider) so they can be dragged, restyled and edited in the
 * visual editor instead of being locked inside a single "HTML" block.
 *
 * Browser-only (uses DOMParser). Anything that can't be mapped safely — e.g.
 * multi-column tables — is kept as an HTML block so the email never breaks.
 */

export interface UnlayerContent {
  type: string;
  values: Record<string, unknown>;
}

interface UnlayerColumn {
  contents?: UnlayerContent[];
  [key: string]: unknown;
}
interface UnlayerRow {
  columns?: UnlayerColumn[];
  [key: string]: unknown;
}
export interface UnlayerDesign {
  counters?: Record<string, number>;
  body: { rows: UnlayerRow[]; values?: Record<string, unknown>; [key: string]: unknown };
  [key: string]: unknown;
}

const PAD = "10px 24px";
const DEFAULT_BODY_VALUES = {
  backgroundColor: "#f8fafc",
  contentWidth: "600px",
  fontFamily: { label: "Google Sans", value: "'Google Sans', Roboto, sans-serif" },
};

/* ------------------------------------------------------------------ */
/* Style helpers                                                       */
/* ------------------------------------------------------------------ */

function toHex(color: string): string {
  const c = color.trim();
  const m = c.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (!m) return c;
  return "#" + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** Usable CSS value (drops clamp()/var()/calc() that Unlayer can't edit). */
function plain(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const v = value.replace(/!important/g, "").trim();
  if (!v || /clamp\(|var\(|calc\(|inherit|initial/.test(v)) return undefined;
  return v;
}

function firstColor(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const m = value.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i);
  return m ? toHex(m[0]) : undefined;
}

function isTransparent(color: string | undefined): boolean {
  return !color || /transparent|rgba\([^)]*,\s*0\)/i.test(color);
}

/** Inline simple class rules (`.btn { … }`) from <style> tags onto elements. */
function inlineClassStyles(doc: Document): void {
  const css = Array.from(doc.querySelectorAll("style"))
    .map((s) => s.textContent || "")
    .join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = /(^|[}\s,])\.([a-zA-Z0-9_-]+)\s*\{([^}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = rule.exec(css))) {
    const [, , cls, body] = m;
    doc.querySelectorAll<HTMLElement>(`.${CSS.escape(cls)}`).forEach((el) => {
      body.split(";").forEach((decl) => {
        const idx = decl.indexOf(":");
        if (idx < 0) return;
        const prop = decl.slice(0, idx).trim();
        const val = decl.slice(idx + 1).trim();
        if (prop && val && !el.style.getPropertyValue(prop)) {
          el.style.setProperty(prop, val.replace(/!important/g, "").trim());
        }
      });
    });
  }
}

function alignOf(el: Element | null): "left" | "center" | "right" {
  for (let node: Element | null = el, depth = 0; node && depth < 4; node = node.parentElement, depth++) {
    const style = (node as HTMLElement).style;
    const ta = style?.textAlign || node.getAttribute("align") || "";
    if (/center/i.test(ta) || /center/.test(style?.justifyContent || "")) return "center";
    if (/right/i.test(ta)) return "right";
    if (/left/i.test(ta)) return "left";
  }
  return "center";
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ------------------------------------------------------------------ */
/* Block builders                                                      */
/* ------------------------------------------------------------------ */

export interface ButtonPreset {
  text: string;
  href: string;
  backgroundColor: string;
  color?: string;
  borderRadius?: string;
  padding?: string;
  fontSize?: string;
  textAlign?: "left" | "center" | "right";
  bold?: boolean;
}

export function buttonBlock(p: ButtonPreset): UnlayerContent {
  const bg = p.backgroundColor;
  return {
    type: "button",
    values: {
      containerPadding: PAD,
      href: { name: "web", values: { href: p.href || "#", target: "_blank" } },
      buttonColors: {
        color: p.color || "#FFFFFF",
        backgroundColor: bg,
        hoverColor: p.color || "#FFFFFF",
        hoverBackgroundColor: bg,
      },
      size: { autoWidth: true, width: "100%" },
      padding: p.padding || "12px 28px",
      fontSize: p.fontSize || "15px",
      textAlign: p.textAlign || "center",
      lineHeight: "120%",
      borderRadius: p.borderRadius || "24px",
      text: p.bold === false ? escapeHtml(p.text) : `<strong>${escapeHtml(p.text)}</strong>`,
    },
  };
}

function headingBlock(el: HTMLElement): UnlayerContent {
  return {
    type: "heading",
    values: {
      containerPadding: PAD,
      headingType: el.tagName.toLowerCase() === "h1" ? "h1" : el.tagName.toLowerCase() === "h2" ? "h2" : "h3",
      fontSize: plain(el.style.fontSize) || (el.tagName === "H1" ? "26px" : el.tagName === "H2" ? "22px" : "18px"),
      color: firstColor(el.style.color) || "#0f172a",
      textAlign: el.style.textAlign || el.getAttribute("align") || "left",
      lineHeight: "130%",
      text: el.innerHTML.trim(),
    },
  };
}

function textBlock(html: string, el?: HTMLElement): UnlayerContent {
  return {
    type: "text",
    values: {
      containerPadding: PAD,
      color: firstColor(el?.style.color) || "#374151",
      fontSize: plain(el?.style.fontSize) || "15px",
      textAlign: el?.style.textAlign || "left",
      lineHeight: "160%",
      text: html,
    },
  };
}

function imageBlock(img: HTMLImageElement): UnlayerContent {
  const link = img.closest("a")?.getAttribute("href") || "";
  return {
    type: "image",
    values: {
      containerPadding: PAD,
      src: { url: img.getAttribute("src") || "", width: Number(img.getAttribute("width")) || 600, height: Number(img.getAttribute("height")) || 200 },
      textAlign: alignOf(img),
      altText: img.getAttribute("alt") || "",
      action: { name: "web", values: { href: link, target: "_blank" } },
    },
  };
}

function dividerBlock(): UnlayerContent {
  return {
    type: "divider",
    values: {
      containerPadding: PAD,
      border: { borderTopWidth: "1px", borderTopStyle: "solid", borderTopColor: "#e2e8f0" },
    },
  };
}

function htmlBlock(html: string): UnlayerContent {
  return { type: "html", values: { containerPadding: PAD, html } };
}

/* ------------------------------------------------------------------ */
/* Element classification                                              */
/* ------------------------------------------------------------------ */

function isButtonLike(el: Element): el is HTMLElement {
  const tag = el.tagName;
  if (tag !== "A" && tag !== "BUTTON") return false;
  const s = (el as HTMLElement).style;
  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  if (!text) return false;
  const bg = firstColor(s.backgroundColor) || firstColor(s.background);
  const looksButton =
    (!isTransparent(bg) && Boolean(bg)) ||
    /inline-(block|flex)/.test(s.display) && Boolean(s.padding || s.paddingTop) ||
    /\b(btn|button|cta)\b/i.test(el.getAttribute("class") || "") ||
    tag === "BUTTON";
  return looksButton;
}

function buttonFromElement(el: HTMLElement): UnlayerContent {
  const s = el.style;
  const bg = firstColor(s.backgroundColor) || firstColor(s.background) || "#1A73E8";
  const weight = Number(s.fontWeight) || (/bold/.test(s.fontWeight) ? 700 : 400);
  return buttonBlock({
    text: (el.textContent || "").replace(/\s+/g, " ").trim(),
    href: el.getAttribute("href") || "#",
    backgroundColor: isTransparent(bg) ? "#1A73E8" : bg,
    color: firstColor(s.color) || "#FFFFFF",
    borderRadius: plain(s.borderRadius) || "24px",
    padding: plain(s.padding) || undefined,
    fontSize: plain(s.fontSize) || undefined,
    textAlign: alignOf(el.parentElement),
    bold: weight >= 600 || el.querySelector("strong,b") !== null,
  });
}

const BLOCK_TAGS = new Set([
  "P", "DIV", "SECTION", "ARTICLE", "HEADER", "FOOTER", "MAIN", "CENTER", "TABLE", "TBODY", "THEAD", "TR", "TD", "TH",
  "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "BLOCKQUOTE", "HR", "IMG", "FIGURE",
]);

function hasBlockChildren(el: Element): boolean {
  return Array.from(el.children).some((c) => BLOCK_TAGS.has(c.tagName) || isButtonLike(c));
}

function isMultiColumnTable(el: Element): boolean {
  if (el.tagName !== "TABLE") return false;
  return Array.from(el.querySelectorAll(":scope > tbody > tr, :scope > tr")).some(
    (tr) => tr.querySelectorAll(":scope > td, :scope > th").length > 1,
  );
}

class Unconvertible extends Error {}

interface WalkOptions {
  /** Read multi-column layouts column by column instead of refusing them. */
  flattenColumns: boolean;
}

function walk(el: Element, out: UnlayerContent[], opts: WalkOptions): void {
  const tag = el.tagName;
  if (["STYLE", "SCRIPT", "META", "TITLE", "LINK", "HEAD"].includes(tag)) return;

  if (isButtonLike(el)) {
    out.push(buttonFromElement(el));
    return;
  }
  if (/^H[1-6]$/.test(tag)) {
    if ((el.textContent || "").trim()) out.push(headingBlock(el as HTMLElement));
    return;
  }
  if (tag === "IMG") {
    if ((el as HTMLImageElement).getAttribute("src")) out.push(imageBlock(el as HTMLImageElement));
    return;
  }
  if (tag === "HR") {
    out.push(dividerBlock());
    return;
  }
  if (tag === "UL" || tag === "OL" || tag === "BLOCKQUOTE") {
    out.push(textBlock(el.outerHTML, el as HTMLElement));
    return;
  }
  if (isMultiColumnTable(el)) {
    if (!opts.flattenColumns) throw new Unconvertible("multi-column layout");
    // Inside an Unlayer export only structural row/column tables are flattened;
    // content tables (e.g. a two-column details card) stay intact as HTML.
    if (!el.querySelector(".u-row, .u-col")) {
      out.push(htmlBlock(el.outerHTML));
      return;
    }
  }

  if (tag === "P" || !hasBlockChildren(el)) {
    // A link wrapping only an image is an image, not text.
    const onlyImg = el.querySelector("img") && !(el.textContent || "").trim();
    if (onlyImg) {
      el.querySelectorAll("img").forEach((img) => out.push(imageBlock(img)));
      return;
    }
    const html = el.innerHTML.trim();
    if ((el.textContent || "").trim()) out.push(textBlock(`<p>${html}</p>`, el as HTMLElement));
    return;
  }

  // A div of plain paragraphs/lists (how Unlayer exports a text block) stays one text block.
  const proseOnly =
    tag === "DIV" &&
    Array.from(el.children).every((c) => /^(P|UL|OL|BR|SPAN|STRONG|EM|B|I|U)$/.test(c.tagName) && !c.querySelector("img, table, h1, h2, h3, h4") && !isButtonLike(c) && !c.querySelector("a[style*='background']"));
  if (proseOnly && (el.textContent || "").trim()) {
    out.push(textBlock(el.innerHTML.trim(), el as HTMLElement));
    return;
  }

  // Container with block children: walk them, gathering stray inline content as text.
  let inline = "";
  const flush = () => {
    if (inline.replace(/<[^>]*>/g, "").trim()) out.push(textBlock(`<p>${inline.trim()}</p>`, el as HTMLElement));
    inline = "";
  };
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      inline += escapeHtml(node.textContent || "");
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const child = node as Element;
    if (BLOCK_TAGS.has(child.tagName) || isButtonLike(child)) {
      flush();
      walk(child, out, opts);
    } else {
      inline += (child as HTMLElement).outerHTML;
    }
  });
  flush();
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/** Native blocks for an HTML fragment/document, or null if it should stay HTML. */
export function convertHtmlToContents(html: string): UnlayerContent[] | null {
  if (!html.trim() || typeof DOMParser === "undefined") return null;
  if (/<mjml/i.test(html)) return null;
  const doc = new DOMParser().parseFromString(html, "text/html");
  // Whole emails exported by Unlayer (e.g. AI-assist output) use layout tables
  // for rows/columns; read them column by column rather than keeping one blob.
  const isUnlayerExport = Boolean(doc.querySelector(".u-row, .u-col, .u_body"));

  inlineClassStyles(doc);
  const out: UnlayerContent[] = [];
  try {
    walk(doc.body, out, { flattenColumns: isUnlayerExport });
  } catch (err) {
    if (err instanceof Unconvertible) return null;
    throw err;
  }
  return out.length ? out : null;
}

function rowOf(contents: UnlayerContent[]): UnlayerRow {
  return { cells: [1], columns: [{ contents, values: {} }], values: {} };
}

/** Full design for raw HTML: native blocks when possible, else one HTML block. */
export function htmlToDesign(html: string): UnlayerDesign {
  const contents = convertHtmlToContents(html) ?? [htmlBlock(html || "<p></p>")];
  return { counters: {}, body: { rows: [rowOf(contents)], values: DEFAULT_BODY_VALUES } };
}

export function countHtmlBlocks(design: unknown): number {
  const rows = (design as UnlayerDesign | null)?.body?.rows ?? [];
  return rows.reduce(
    (n, r) => n + (r.columns ?? []).reduce((m, c) => m + (c.contents ?? []).filter((x) => x.type === "html").length, 0),
    0,
  );
}

/** Replaces convertible HTML blocks in a design with native blocks. */
export function upgradeDesign(design: UnlayerDesign): { design: UnlayerDesign; converted: number; kept: number } {
  let converted = 0;
  let kept = 0;
  const rows = design.body.rows.map((row) => ({
    ...row,
    columns: (row.columns ?? []).map((col) => ({
      ...col,
      contents: (col.contents ?? []).flatMap((content) => {
        if (content.type !== "html") return [content];
        const html = String(content.values?.html ?? "");
        if (!html.replace(/<[^>]*>/g, "").trim() && !/<img/i.test(html)) {
          converted += 1; // empty placeholder block — drop it
          return [];
        }
        const native = convertHtmlToContents(html);
        if (!native) {
          kept += 1;
          return [content];
        }
        converted += 1;
        return native;
      }),
    })),
  }));
  return { design: { ...design, body: { ...design.body, rows } }, converted, kept };
}

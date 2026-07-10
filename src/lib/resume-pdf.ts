import {
  PDFDocument,
  PDFFont,
  PDFPage,
  rgb,
  StandardFonts,
  type RGB,
} from "pdf-lib";
import type { Profile } from "./types";

/* Herbarium ink on paper — the brand, in print. */
const INK = rgb(0.086, 0.145, 0.114); // #16251d
const SOFT = rgb(0.294, 0.365, 0.318); // #4b5d51
const ACCENT = rgb(0.118, 0.302, 0.231); // #1e4d3b
const RULE = rgb(0.839, 0.859, 0.788); // #d6dbc9

const PAGE = { width: 595.28, height: 841.89 }; // A4
const MARGIN = 54;
const CONTENT_W = PAGE.width - MARGIN * 2;

/** "2024-03" → "Mar 2024"; bare years and free text pass through. */
function fmtDate(value?: string) {
  if (!value) return "";
  const m = /^(\d{4})-(\d{2})$/.exec(value.trim());
  if (!m) return value;
  const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  return `${months[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
}

function span(start?: string, end?: string, current?: boolean) {
  const from = fmtDate(start);
  const to = current ? "Present" : fmtDate(end);
  return [from, to].filter(Boolean).join(" — ");
}

function stripUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

class Writer {
  page!: PDFPage;
  y = 0;

  constructor(
    private doc: PDFDocument,
    private regular: PDFFont,
    private bold: PDFFont,
  ) {
    this.addPage();
  }

  addPage() {
    this.page = this.doc.addPage([PAGE.width, PAGE.height]);
    this.y = PAGE.height - MARGIN;
  }

  ensure(height: number) {
    if (this.y - height < MARGIN) this.addPage();
  }

  wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
    const lines: string[] = [];
    for (const raw of text.split("\n")) {
      const words = raw.split(/\s+/).filter(Boolean);
      let line = "";
      for (const word of words) {
        const attempt = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(attempt, size) <= maxWidth || !line) {
          line = attempt;
        } else {
          lines.push(line);
          line = word;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  paragraph(
    text: string,
    {
      size = 9.8,
      color = INK,
      font = this.regular,
      lineHeight = 1.42,
      indent = 0,
      hanging = 0,
      after = 0,
    }: {
      size?: number;
      color?: RGB;
      font?: PDFFont;
      lineHeight?: number;
      indent?: number;
      hanging?: number;
      after?: number;
    } = {},
  ) {
    const lines = this.wrap(text, font, size, CONTENT_W - indent - hanging);
    const lh = size * lineHeight;
    for (const [i, line] of lines.entries()) {
      this.ensure(lh);
      this.page.drawText(line, {
        x: MARGIN + indent + (i > 0 ? hanging : 0),
        y: this.y - size,
        size,
        font,
        color,
      });
      this.y -= lh;
    }
    this.y -= after;
  }

  /** Left text (bold) with a right-aligned date on the same baseline. */
  headline(left: string, right: string, size = 10.8) {
    const rightW = right
      ? this.regular.widthOfTextAtSize(right, 8.8) + 10
      : 0;
    const lines = this.wrap(left, this.bold, size, CONTENT_W - rightW);
    this.ensure(size * 1.5);
    if (right) {
      this.page.drawText(right, {
        x: PAGE.width - MARGIN - this.regular.widthOfTextAtSize(right, 8.8),
        y: this.y - size,
        size: 8.8,
        font: this.regular,
        color: SOFT,
      });
    }
    for (const line of lines) {
      this.ensure(size * 1.45);
      this.page.drawText(line, {
        x: MARGIN,
        y: this.y - size,
        size,
        font: this.bold,
        color: INK,
      });
      this.y -= size * 1.45;
    }
  }

  section(title: string) {
    this.ensure(34);
    this.y -= 14;
    this.page.drawText(title.toUpperCase(), {
      x: MARGIN,
      y: this.y - 9,
      size: 9,
      font: this.bold,
      color: ACCENT,
    });
    this.y -= 14;
    this.page.drawLine({
      start: { x: MARGIN, y: this.y },
      end: { x: PAGE.width - MARGIN, y: this.y },
      thickness: 0.7,
      color: RULE,
    });
    this.y -= 8;
  }

  rule(color = RULE, thickness = 0.7, gap = 10) {
    this.page.drawLine({
      start: { x: MARGIN, y: this.y },
      end: { x: PAGE.width - MARGIN, y: this.y },
      thickness,
      color,
    });
    this.y -= gap;
  }
}

/** Typesets the live profile as a one-column A4 résumé. */
export async function generateResumePdf(profile: Profile): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  doc.setTitle(`${profile.displayName} — Résumé`);
  doc.setAuthor(profile.displayName);
  doc.setCreator("Folium");

  const w = new Writer(doc, regular, bold);

  // header
  w.paragraph(profile.displayName, {
    font: bold,
    size: 21,
    lineHeight: 1.15,
    after: 2,
  });
  if (profile.headline) {
    w.paragraph(profile.headline, { size: 11, color: ACCENT, after: 4 });
  }
  const contact = [
    profile.location,
    profile.socials.email,
    profile.socials.website && stripUrl(profile.socials.website),
    profile.socials.github && stripUrl(profile.socials.github),
    profile.socials.linkedin && stripUrl(profile.socials.linkedin),
    profile.availableForHire ? "Available for hire" : undefined,
  ]
    .filter(Boolean)
    .join("  ·  ");
  if (contact) w.paragraph(contact, { size: 8.8, color: SOFT, after: 8 });
  w.rule(ACCENT, 1.1, 4);

  if (profile.bio) {
    w.section("Summary");
    w.paragraph(profile.bio, { after: 2 });
  }

  if (profile.skills.length > 0) {
    w.section("Skills");
    w.paragraph(profile.skills.join("  ·  "), { after: 2 });
  }

  if (profile.experience.length > 0) {
    w.section("Experience");
    for (const [i, role] of profile.experience.entries()) {
      w.headline(
        `${role.role} — ${role.company}`,
        span(role.start, role.end, role.current),
      );
      if (role.location) {
        w.paragraph(role.location, { size: 8.8, color: SOFT });
      }
      if (role.summary) {
        w.paragraph(role.summary, { size: 9.5, color: INK });
      }
      for (const highlight of role.highlights.filter(Boolean)) {
        w.paragraph(`•  ${highlight}`, {
          size: 9.5,
          indent: 4,
          hanging: 10,
        });
      }
      if (i < profile.experience.length - 1) w.y -= 8;
    }
  }

  if (profile.education.length > 0) {
    // keep short sections in one piece — no lone headers or orphan rows
    w.ensure(40 + profile.education.length * 16);
    w.section("Education");
    for (const edu of profile.education) {
      w.headline(
        `${edu.degree} — ${edu.school}`,
        span(edu.start, edu.end),
        10,
      );
    }
  }

  if (profile.certifications.length > 0) {
    w.ensure(40 + profile.certifications.length * 16);
    w.section("Certifications");
    for (const cert of profile.certifications) {
      w.paragraph(
        `${cert.name} — ${cert.issuer}${cert.year ? ` (${cert.year})` : ""}`,
        { size: 9.5 },
      );
    }
  }

  return doc.save();
}

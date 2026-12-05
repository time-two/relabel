import PptxGenJS from 'pptxgenjs';
import { PITCH_DECK_SLIDES } from '../data/pitchDeckData';

const COLORS = {
  ground: '08090A',
  surface: '16171C',
  mutedSurface: '1E1F25',
  hairline: '2B2D36',
  ink: 'F7F8F8',
  inkMuted: 'A1A6B2',
  accent: '6D28D9',
  accentSoft: 'A78BFA',
  lavenderLight: 'EDE9FE',
  white: 'FFFFFF',
};

export async function downloadRelabelPptx(): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in (16:9)
  pptx.author = 'Relabel Team';
  pptx.title = 'Relabel — Suggested Accessible Names for Unlabeled Web Controls';
  pptx.subject = 'Accessibility Chrome Extension + Gemini Vision Set-of-Marks';

  for (const s of PITCH_DECK_SLIDES) {
    const slide = pptx.addSlide();
    slide.background = { color: COLORS.ground };
    slide.addNotes(s.speakerNotes);

    // Top drafting bar
    slide.addText(s.kicker.toUpperCase(), {
      x: 0.65,
      y: 0.42,
      w: 9.5,
      h: 0.3,
      fontFace: 'Courier New',
      fontSize: 10,
      color: COLORS.inkMuted,
    });
    slide.addText(`RELABEL  /  ${s.number} OF 12`, {
      x: 10.4,
      y: 0.42,
      w: 2.28,
      h: 0.3,
      align: 'right',
      fontFace: 'Courier New',
      fontSize: 10,
      color: COLORS.accentSoft,
      bold: true,
    });
    slide.addShape(pptx.ShapeType.line, {
      x: 0.65,
      y: 0.78,
      w: 12.03,
      h: 0,
      line: { color: COLORS.hairline, width: 1 },
    });

    if (s.layout === 'title') {
      // Violet datum marker bar on hero title slide
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.65,
        y: 1.55,
        w: 0.8,
        h: 0.08,
        fill: { color: COLORS.accentSoft },
      });

      slide.addText(s.title, {
        x: 0.65,
        y: 1.85,
        w: 11.5,
        h: 1.2,
        fontFace: 'Arial',
        fontSize: 58,
        bold: true,
        color: COLORS.ink,
      });

      if (s.subtitle) {
        slide.addText(s.subtitle, {
          x: 0.65,
          y: 3.15,
          w: 9.8,
          h: 1.45,
          fontFace: 'Arial',
          fontSize: 19,
          color: COLORS.inkMuted,
          lineSpacingMultiple: 1.35,
        });
      }

      // 4 concise engineering pillars along bottom strip
      const pillars = [
        ['01. Gap-Filler', 'Only acts on unlabeled controls'],
        ['02. Set-of-Marks', 'Numbered boxes + Gemini Vision'],
        ['03. Safety First', 'Caution prefix + zero retention'],
        ['04. Reversible', 'Standard ARIA + WeakMap Undo'],
      ];
      pillars.forEach(([head, desc], i) => {
        const bx = 0.65 + i * 3.05;
        slide.addShape(pptx.ShapeType.rect, {
          x: bx,
          y: 5.05,
          w: 2.88,
          h: 1.35,
          fill: { color: COLORS.surface },
          line: { color: COLORS.hairline, width: 1 },
        });
        slide.addText(head, {
          x: bx + 0.18,
          y: 5.22,
          w: 2.52,
          h: 0.35,
          fontFace: 'Courier New',
          fontSize: 11,
          bold: true,
          color: COLORS.accentSoft,
        });
        slide.addText(desc, {
          x: bx + 0.18,
          y: 5.6,
          w: 2.52,
          h: 0.6,
          fontFace: 'Arial',
          fontSize: 12,
          color: COLORS.ink,
        });
      });
    } else {
      // Standard slide heading & subtitle
      slide.addText(s.title, {
        x: 0.65,
        y: 1.0,
        w: 11.8,
        h: 0.72,
        fontFace: 'Arial',
        fontSize: 30,
        bold: true,
        color: COLORS.ink,
      });

      if (s.subtitle) {
        slide.addText(s.subtitle, {
          x: 0.65,
          y: 1.72,
          w: 11.4,
          h: 0.68,
          fontFace: 'Arial',
          fontSize: 14,
          color: COLORS.inkMuted,
        });
      }

      if (s.layout === 'stats' && s.stats) {
        s.stats.forEach((st, idx) => {
          const w = 2.25;
          const x = 0.65 + idx * 2.44;
          const pctMatch = st.value.match(/(\d+(?:\.\d+)?)%/);
          const pct = pctMatch ? Math.max(0.05, Math.min(1, Number(pctMatch[1]) / 100)) : 0;

          slide.addShape(pptx.ShapeType.rect, {
            x,
            y: 2.75,
            w,
            h: 3.45,
            fill: { color: idx === 0 ? COLORS.accent : COLORS.surface },
            line: { color: idx === 0 ? COLORS.accentSoft : COLORS.hairline, width: 1 },
          });
          slide.addText(st.value, {
            x: x + 0.18,
            y: 2.98,
            w: w - 0.36,
            h: 0.78,
            fontFace: 'Courier New',
            fontSize: 34,
            bold: true,
            color: idx === 0 ? COLORS.white : COLORS.accentSoft,
          });
          if (pct > 0) {
            const barW = w - 0.36;
            slide.addShape(pptx.ShapeType.rect, {
              x: x + 0.18,
              y: 3.82,
              w: barW,
              h: 0.08,
              fill: { color: idx === 0 ? '4C1D95' : COLORS.hairline },
            });
            slide.addShape(pptx.ShapeType.rect, {
              x: x + 0.18,
              y: 3.82,
              w: barW * pct,
              h: 0.08,
              fill: { color: idx === 0 ? COLORS.white : COLORS.accentSoft },
            });
          }
          slide.addText(st.label, {
            x: x + 0.18,
            y: 4.12,
            w: w - 0.36,
            h: 0.9,
            fontFace: 'Arial',
            fontSize: 13.5,
            bold: true,
            color: idx === 0 ? COLORS.white : COLORS.ink,
          });
          slide.addText(st.detail, {
            x: x + 0.18,
            y: 5.15,
            w: w - 0.36,
            h: 0.8,
            fontFace: 'Arial',
            fontSize: 11,
            color: idx === 0 ? COLORS.lavenderLight : COLORS.inkMuted,
          });
        });
      }

      if (s.layout === 'two_column' && s.columns) {
        s.columns.forEach((col, idx) => {
          const x = idx === 0 ? 0.65 : 6.85;
          const w = 5.83;
          slide.addShape(pptx.ShapeType.rect, {
            x,
            y: 2.58,
            w,
            h: 4.05,
            fill: { color: COLORS.surface },
            line: { color: col.accent ? COLORS.accent : COLORS.hairline, width: col.accent ? 1.5 : 1 },
          });
          slide.addShape(pptx.ShapeType.rect, {
            x,
            y: 2.58,
            w,
            h: 0.52,
            fill: { color: col.accent ? COLORS.accent : COLORS.mutedSurface },
          });
          slide.addText(col.heading, {
            x: x + 0.22,
            y: 2.66,
            w: w - 0.44,
            h: 0.36,
            fontFace: 'Arial',
            fontSize: 13.5,
            bold: true,
            color: col.accent ? COLORS.white : COLORS.ink,
          });

          const bulletItems = col.bullets.map((b) => ({
            text: b,
            options: {
              bullet: { code: '2022' },
              paraSpaceAfter: 10,
              fontSize: 13,
              color: COLORS.ink,
              fontFace: 'Arial',
            },
          }));
          slide.addText(bulletItems, {
            x: x + 0.24,
            y: 3.28,
            w: w - 0.48,
            h: 3.2,
            valign: 'top',
          });
        });
      }

      if (s.layout === 'pipeline' && s.steps) {
        s.steps.forEach((step, idx) => {
          const w = 2.82;
          const x = 0.65 + idx * 3.07;
          slide.addShape(pptx.ShapeType.rect, {
            x,
            y: 2.65,
            w,
            h: 3.9,
            fill: { color: COLORS.surface },
            line: { color: COLORS.hairline, width: 1 },
          });
          slide.addText(step.num, {
            x: x + 0.2,
            y: 2.85,
            w: 1.0,
            h: 0.45,
            fontFace: 'Courier New',
            fontSize: 22,
            bold: true,
            color: COLORS.accentSoft,
          });
          slide.addText(step.title, {
            x: x + 0.2,
            y: 3.4,
            w: w - 0.4,
            h: 0.65,
            fontFace: 'Arial',
            fontSize: 14.5,
            bold: true,
            color: COLORS.ink,
          });
          slide.addText(step.detail, {
            x: x + 0.2,
            y: 4.15,
            w: w - 0.4,
            h: 1.55,
            fontFace: 'Arial',
            fontSize: 12,
            color: COLORS.inkMuted,
          });
          slide.addShape(pptx.ShapeType.line, {
            x: x + 0.2,
            y: 5.9,
            w: w - 0.4,
            h: 0,
            line: { color: COLORS.hairline, width: 1 },
          });
          slide.addText(step.metric, {
            x: x + 0.2,
            y: 6.02,
            w: w - 0.4,
            h: 0.35,
            fontFace: 'Courier New',
            fontSize: 12,
            bold: true,
            color: COLORS.ink,
          });
        });
      }

      if (s.layout === 'table' && s.tableHeaders && s.tableRows) {
        const rows: PptxGenJS.TableRow[] = [
          s.tableHeaders.map((h) => ({
            text: h,
            options: {
              bold: true,
              fill: { color: COLORS.accent },
              color: COLORS.white,
              fontFace: 'Arial',
              fontSize: 12,
              margin: 8,
            },
          })),
          ...s.tableRows.map((r, rIdx) => [
            {
              text: r.col1,
              options: {
                bold: true,
                fill: { color: rIdx % 2 === 0 ? COLORS.surface : COLORS.mutedSurface },
                color: COLORS.accentSoft,
                fontFace: 'Courier New',
                fontSize: 11,
                margin: 8,
              },
            },
            {
              text: r.col2,
              options: {
                fill: { color: rIdx % 2 === 0 ? COLORS.surface : COLORS.mutedSurface },
                color: COLORS.ink,
                fontFace: 'Arial',
                fontSize: 11.5,
                margin: 8,
              },
            },
            {
              text: r.col3,
              options: {
                fill: { color: rIdx % 2 === 0 ? COLORS.surface : COLORS.mutedSurface },
                color: COLORS.inkMuted,
                fontFace: 'Arial',
                fontSize: 11.5,
                margin: 8,
              },
            },
          ]),
        ];

        slide.addTable(rows, {
          x: 0.65,
          y: 2.55,
          w: 12.03,
          colW: [3.1, 4.43, 4.5],
          border: { type: 'solid', color: COLORS.hairline, pt: 1 },
          valign: 'top',
        });
      }

      if (s.layout === 'timeline' && s.steps) {
        s.steps.forEach((step, idx) => {
          const w = 2.26;
          const x = 0.65 + idx * 2.44;
          slide.addShape(pptx.ShapeType.rect, {
            x,
            y: 2.68,
            w,
            h: 0.45,
            fill: { color: idx === 2 ? COLORS.accent : COLORS.mutedSurface },
          });
          slide.addText(step.num, {
            x: x + 0.12,
            y: 2.75,
            w: w - 0.24,
            h: 0.3,
            fontFace: 'Courier New',
            fontSize: 11,
            bold: true,
            color: idx === 2 ? COLORS.white : COLORS.accentSoft,
          });
          slide.addShape(pptx.ShapeType.rect, {
            x,
            y: 3.13,
            w,
            h: 3.35,
            fill: { color: COLORS.surface },
            line: { color: COLORS.hairline, width: 1 },
          });
          slide.addText(step.title, {
            x: x + 0.14,
            y: 3.32,
            w: w - 0.28,
            h: 0.6,
            fontFace: 'Arial',
            fontSize: 13.5,
            bold: true,
            color: COLORS.ink,
          });
          slide.addText(step.detail, {
            x: x + 0.14,
            y: 4.02,
            w: w - 0.28,
            h: 1.8,
            fontFace: 'Arial',
            fontSize: 11.5,
            color: COLORS.inkMuted,
          });
          slide.addText(step.metric.toUpperCase(), {
            x: x + 0.14,
            y: 6.02,
            w: w - 0.28,
            h: 0.3,
            fontFace: 'Courier New',
            fontSize: 10,
            bold: true,
            color: COLORS.accentSoft,
          });
        });
      }
    }

    // Bottom drafting footer rule
    slide.addShape(pptx.ShapeType.line, {
      x: 0.65,
      y: 6.88,
      w: 12.03,
      h: 0,
      line: { color: COLORS.hairline, width: 1 },
    });
    slide.addText(s.footerNote, {
      x: 0.65,
      y: 6.96,
      w: 12.03,
      h: 0.34,
      fontFace: 'Courier New',
      fontSize: 9.5,
      color: COLORS.inkMuted,
    });
  }

  await pptx.writeFile({ fileName: 'Relabel_Round1_Pitch_Deck.pptx' });
}

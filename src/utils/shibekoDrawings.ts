/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Векторные технические чертежи по методическому пособию А. С. Шибеко (БНТУ, 2018)
 * и ГОСТ 2.306 для отчета (HTML/PDF) и экспорта в Microsoft Word (.docx):
 *  - Рис. 2.1: Конструкция наружной стены (С1–С30, по рис. 1.1 Шибеко)
 *  - Рис. 3.1: Конструкция покрытия / чердачного перекрытия с многопустотной плитой (П1–П30, по рис. 1.2)
 *  - Рис. 4.1: Конструкция перекрытия над техническим подпольем (ПТП1–ПТП20, по рис. 1.3)
 *  - Рис. 4.2: Приведенный план подвала L × B, цоколь и 4 зоны пола по грунту (СП 2.04.01 Прил. К.1)
 *  - Рис. 5.1: Конструктивная схема оконного блока (О1–О44, Вариант I / II по рис. 6.1–6.2 Шибеко)
 *  - Рис. 5.2: Расчетная схема здания для определения воздухопроницаемости окон (по рис. 6.4 Шибеко)
 */

import { FullCourseworkCalculation } from '../logic/calculations';

function esc(text: string | number): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtComma(val: number, digits = 2): string {
  return Number.isFinite(val) ? val.toFixed(digits).replace('.', ',') : '—';
}

function fmtMm(thicknessMeters: number): string {
  const mm = thicknessMeters * 1000;
  if (mm < 10) return fmtComma(mm, 1);
  return String(Math.round(mm));
}

function classifyMaterialHatch(name: string, isVaporBarrier?: boolean, isInsulation?: boolean): string {
  if (isVaporBarrier) return 'url(#hatch-vb)';
  const low = name.toLowerCase();
  if (
    isInsulation ||
    low.includes('утепл') ||
    low.includes('минерал') ||
    low.includes('пенополист') ||
    low.includes('пенополиурет') ||
    low.includes('минват') ||
    low.includes('вата') ||
    low.includes('экструд')
  ) {
    return 'url(#hatch-insulation)';
  }
  if (low.includes('кирпич') || low.includes('кладк') || low.includes('камн') || low.includes('блок') || low.includes('газосил')) {
    return 'url(#hatch-brick)';
  }
  if (low.includes('железобетон') || low.includes('ж/б') || low.includes('бетон') || low.includes('панел')) {
    return 'url(#hatch-concrete)';
  }
  if (low.includes('дерев') || low.includes('елов') || low.includes('сосн') || low.includes('доск') || low.includes('лаг') || low.includes('паркет') || low.includes('двп')) {
    return 'url(#hatch-wood)';
  }
  if (low.includes('рубероид') || low.includes('гидроизол') || low.includes('битум') || low.includes('кров') || low.includes('линолеум')) {
    return 'url(#hatch-roofing)';
  }
  return 'url(#hatch-plaster)';
}

const SHARED_HATCH_DEFS = `
  <defs>
    <pattern id="hatch-concrete" width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M0,10 L10,0 M-2,2 L2,-2 M8,12 L12,8" stroke="#222" stroke-width="0.7" />
      <circle cx="3" cy="3" r="0.6" fill="#222" />
      <circle cx="8" cy="7" r="0.6" fill="#222" />
    </pattern>
    <pattern id="hatch-brick" width="12" height="12" patternUnits="userSpaceOnUse">
      <path d="M0,12 L12,0 M-3,3 L3,-3 M9,15 L15,9" stroke="#222" stroke-width="0.7" />
      <path d="M0,6 L6,0 M6,12 L12,6" stroke="#666" stroke-width="0.45" stroke-dasharray="2 2" />
    </pattern>
    <pattern id="hatch-insulation" width="12" height="12" patternUnits="userSpaceOnUse">
      <path d="M0,0 L12,12 M12,0 L0,12" stroke="#333" stroke-width="0.65" />
    </pattern>
    <pattern id="hatch-wood" width="14" height="8" patternUnits="userSpaceOnUse">
      <path d="M0,4 Q3.5,1 7,4 T14,4" fill="none" stroke="#333" stroke-width="0.65" />
      <path d="M0,7.5 L14,7.5" stroke="#555" stroke-width="0.4" />
    </pattern>
    <pattern id="hatch-plaster" width="8" height="8" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.6" fill="#333" />
      <circle cx="6" cy="5" r="0.6" fill="#333" />
      <circle cx="3" cy="7" r="0.5" fill="#555" />
    </pattern>
    <pattern id="hatch-roofing" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#334155" />
      <path d="M0,3 L6,3" stroke="#94a3b8" stroke-width="0.6" />
    </pattern>
    <pattern id="hatch-vb" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#1e293b" />
    </pattern>
    <pattern id="hatch-soil" width="14" height="14" patternUnits="userSpaceOnUse">
      <path d="M0,14 L14,0" stroke="#475569" stroke-width="0.6" />
      <path d="M0,7 L7,0" stroke="#475569" stroke-width="0.6" />
      <path d="M7,14 L14,7" stroke="#475569" stroke-width="0.6" />
    </pattern>
    <marker id="arrow-black" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#111" />
    </marker>
  </defs>
`;

function dimTick(x: number, y: number): string {
  return `<line x1="${x - 3.5}" y1="${y + 3.5}" x2="${x + 3.5}" y2="${y - 3.5}" stroke="#111" stroke-width="1.1" />`;
}

/**
 * Рис. 2.1 — Конструкция наружной стены (по рис. 1.1 Шибеко)
 */
export function generateWallDrawingSvg(calc: FullCourseworkCalculation): string {
  const { wall, internalConditions } = calc;
  const W = 680;
  const H = 290;
  const startX = 115;
  const maxDrawW = 360;
  const topY = 58;
  const wallH = 148;

  // Визуальные ширины слоев (тонкие слои и ПИ видны отчетливо, толстые пропорциональны)
  const rawWidths = wall.layers.map((l) => {
    if (l.isVaporBarrier) return 6;
    const mm = l.thickness * 1000;
    return Math.max(18, Math.min(130, mm * 0.48));
  });
  const sumRaw = rawWidths.reduce((a, b) => a + b, 0) || 1;
  const scale = maxDrawW / sumRaw;
  const widths = rawWidths.map((w) => Math.max(5, w * scale));

  let curX = startX;
  const rects: string[] = [];
  const dims: string[] = [];
  const callouts: string[] = [];
  const legendItems: string[] = [];

  wall.layers.forEach((l, idx) => {
    const w = widths[idx];
    const x0 = curX;
    const x1 = curX + w;
    const cx = (x0 + x1) / 2;
    const isIns = l.name.toLowerCase().includes('утепл') || (!l.isVaporBarrier && l.lambda <= 0.08);
    const fill = classifyMaterialHatch(l.materialName || l.name, l.isVaporBarrier, isIns);

    rects.push(
      `<rect x="${x0.toFixed(1)}" y="${topY}" width="${w.toFixed(1)}" height="${wallH}" fill="${fill}" stroke="#111" stroke-width="1.2" />`
    );

    // Размерная линия снизу (δ_i, мм)
    const dimY = topY + wallH + 24;
    dims.push(
      `<line x1="${x0.toFixed(1)}" y1="${topY + wallH}" x2="${x0.toFixed(1)}" y2="${dimY + 7}" stroke="#111" stroke-width="0.7" />`
    );
    dims.push(dimTick(x0, dimY));
    if (idx === wall.layers.length - 1) {
      dims.push(
        `<line x1="${x1.toFixed(1)}" y1="${topY + wallH}" x2="${x1.toFixed(1)}" y2="${dimY + 7}" stroke="#111" stroke-width="0.7" />`
      );
      dims.push(dimTick(x1, dimY));
    }
    const mmText = fmtMm(l.thickness);
    const labelY = w < 22 ? dimY + (idx % 2 === 0 ? 15 : -6) : dimY - 5;
    dims.push(
      `<text x="${cx.toFixed(1)}" y="${labelY}" text-anchor="middle" font-size="10" font-family="Times New Roman, serif" fill="#111">${esc(mmText)}</text>`
    );

    // Полка-выноска номера слоя сверху
    const shelfY = topY - (idx % 2 === 0 ? 22 : 36);
    const numLabel = l.isVaporBarrier ? 'ПИ' : String(idx + 1);
    callouts.push(`
      <circle cx="${cx.toFixed(1)}" cy="${topY + 18 + (idx % 2) * 14}" r="2.2" fill="#111" />
      <polyline points="${cx.toFixed(1)},${topY + 18 + (idx % 2) * 14} ${cx.toFixed(1)},${shelfY} ${(cx + 14).toFixed(1)},${shelfY}" fill="none" stroke="#111" stroke-width="0.9" />
      <text x="${(cx + 7).toFixed(1)}" y="${shelfY - 3}" text-anchor="middle" font-size="11" font-weight="bold" font-family="Times New Roman, serif" fill="#111">${esc(numLabel)}</text>
    `);

    const shortMat = (l.materialName || l.name).length > 34
      ? `${(l.materialName || l.name).slice(0, 33)}…`
      : (l.materialName || l.name);
    legendItems.push(`${numLabel} – ${shortMat} (${mmText} мм)`);
    curX = x1;
  });

  const totalX = curX;
  const totalThicknessMm = Math.round(wall.layers.reduce((a, l) => a + l.thickness, 0) * 1000);
  const dimLineY = topY + wallH + 24;
  const totalDimY = topY + wallH + 46;

  // Экспликация справа
  const legendStartX = totalX + 34;
  const legendSvg = legendItems
    .map(
      (txt, i) =>
        `<text x="${legendStartX}" y="${topY + 14 + i * 16}" font-size="9.5" font-family="Times New Roman, serif" fill="#111">${esc(txt)}</text>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  ${SHARED_HATCH_DEFS}
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" />
  <text x="16" y="20" font-size="11.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Схема конструкции наружной стены ${esc(wall.construction.id)} (схема «${esc(wall.construction.type)}», по рис. 1.1 Шибеко)</text>

  <!-- Внутренняя и наружная стороны -->
  <text x="${startX - 52}" y="${topY + 40}" text-anchor="middle" font-size="11" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Внутри</text>
  <text x="${startX - 52}" y="${topY + 56}" text-anchor="middle" font-size="10.5" font-family="Times New Roman, serif" fill="#111">tв = ${esc(fmtComma(internalConditions.t_v, 1))} °C</text>
  <text x="${startX - 52}" y="${topY + 71}" text-anchor="middle" font-size="10" font-family="Times New Roman, serif" fill="#333">φв = ${esc(internalConditions.phi_v)}%</text>

  <!-- Стрелка теплового потока q -->
  <line x1="${startX - 78}" y1="${topY + 106}" x2="${startX - 18}" y2="${topY + 106}" stroke="#111" stroke-width="1.3" marker-end="url(#arrow-black)" />
  <text x="${startX - 48}" y="${topY + 100}" text-anchor="middle" font-size="11" font-style="italic" font-family="Times New Roman, serif" fill="#111">q</text>

  <!-- Слои стены -->
  ${rects.join('\n')}
  ${callouts.join('\n')}

  <!-- Общая линия разрыва сверху/снизу стены -->
  <path d="M${startX - 10},${topY} L${totalX + 10},${topY} M${startX - 10},${topY + wallH} L${totalX + 10},${topY + wallH}" stroke="#111" stroke-width="0.9" />

  <!-- Размерная цепь слоев -->
  <line x1="${startX - 6}" y1="${dimLineY}" x2="${totalX + 6}" y2="${dimLineY}" stroke="#111" stroke-width="0.9" />
  ${dims.join('\n')}

  <!-- Общая толщина стены -->
  <line x1="${startX}" y1="${dimLineY + 7}" x2="${startX}" y2="${totalDimY + 6}" stroke="#111" stroke-width="0.7" />
  <line x1="${totalX}" y1="${dimLineY + 7}" x2="${totalX}" y2="${totalDimY + 6}" stroke="#111" stroke-width="0.7" />
  <line x1="${startX - 6}" y1="${totalDimY}" x2="${totalX + 6}" y2="${totalDimY}" stroke="#111" stroke-width="0.9" />
  ${dimTick(startX, totalDimY)}
  ${dimTick(totalX, totalDimY)}
  <text x="${((startX + totalX) / 2).toFixed(1)}" y="${totalDimY - 4}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Σδ = ${totalThicknessMm} мм</text>

  <!-- Наружный воздух -->
  <text x="${legendStartX}" y="${topY - 22}" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Снаружи: tн = ${esc(fmtComma(wall.design_t_out, 1))} °C</text>
  <text x="${legendStartX}" y="${topY - 4}" font-size="10" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Экспликация слоев:</text>
  ${legendSvg}
</svg>`;
}

/**
 * Рис. 3.1 — Конструкция покрытия / чердачного перекрытия с многопустотной плитой (по рис. 1.2 Шибеко)
 */
export function generateRoofDrawingSvg(calc: FullCourseworkCalculation): string {
  const { roof } = calc;
  const W = 680;
  const H = 310;
  const x0 = 90;
  const drawW = 350;
  const baseBottomY = 248;

  // Строим слои снизу (изнутри помещения) вверх (наружу)
  const layerHeights = roof.layers.map((l) => {
    if (l.isHollowSlab) return 68;
    if (l.isVaporBarrier) return 6;
    const mm = l.thickness * 1000;
    return Math.max(15, Math.min(54, mm * 0.32));
  });

  let curBottom = baseBottomY;
  const shapes: string[] = [];
  const dims: string[] = [];
  const legendItems: string[] = [];
  const dimX = x0 + drawW + 24;

  roof.layers.forEach((l, idx) => {
    const h = layerHeights[idx];
    const yTop = curBottom - h;
    const cy = yTop + h / 2;
    const isIns = !l.isHollowSlab && !l.isVaporBarrier && (l.name.toLowerCase().includes('утепл') || l.lambda <= 0.08);
    const fill = l.isHollowSlab
      ? 'url(#hatch-concrete)'
      : classifyMaterialHatch(l.materialName || l.name, l.isVaporBarrier, isIns);

    shapes.push(
      `<rect x="${x0}" y="${yTop.toFixed(1)}" width="${drawW}" height="${h.toFixed(1)}" fill="${fill}" stroke="#111" stroke-width="1.2" />`
    );

    // Если это многопустотная ж/б плита — рисуем круглые пустоты (по Шибеко рис. 1.2)
    if (l.isHollowSlab) {
      const voidCount = 4;
      const pitchPx = drawW / voidCount;
      const rPx = Math.min(h * 0.34, pitchPx * 0.33);
      for (let k = 0; k < voidCount; k++) {
        const vcx = x0 + pitchPx * (k + 0.5);
        shapes.push(
          `<circle cx="${vcx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rPx.toFixed(1)}" fill="#ffffff" stroke="#111" stroke-width="1.2" />`
        );
        // Осевые линии пустоты
        shapes.push(
          `<line x1="${(vcx - rPx - 4).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(vcx + rPx + 4).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#444" stroke-width="0.6" stroke-dasharray="6 2 1.5 2" />`
        );
        shapes.push(
          `<line x1="${vcx.toFixed(1)}" y1="${(cy - rPx - 4).toFixed(1)}" x2="${vcx.toFixed(1)}" y2="${(cy + rPx + 4).toFixed(1)}" stroke="#444" stroke-width="0.6" stroke-dasharray="6 2 1.5 2" />`
        );
      }
      // Размер шага пустот b и диаметра d
      const v1 = x0 + pitchPx * 0.5;
      const v2 = x0 + pitchPx * 1.5;
      const pDimY = baseBottomY + 22;
      shapes.push(`
        <line x1="${v1.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${v1.toFixed(1)}" y2="${pDimY + 5}" stroke="#111" stroke-width="0.7" />
        <line x1="${v2.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${v2.toFixed(1)}" y2="${pDimY + 5}" stroke="#111" stroke-width="0.7" />
        <line x1="${(v1 - 5).toFixed(1)}" y1="${pDimY}" x2="${(v2 + 5).toFixed(1)}" y2="${pDimY}" stroke="#111" stroke-width="0.9" />
        ${dimTick(v1, pDimY)}
        ${dimTick(v2, pDimY)}
        <text x="${((v1 + v2) / 2).toFixed(1)}" y="${pDimY - 4}" text-anchor="middle" font-size="10" font-family="Times New Roman, serif" fill="#111">шаг ${roof.hollowCore.spacing} мм, Ø${roof.hollowCore.voidDiameter} мм</text>
      `);
    }

    // Размерная линия справа
    dims.push(
      `<line x1="${x0 + drawW}" y1="${yTop.toFixed(1)}" x2="${dimX + 6}" y2="${yTop.toFixed(1)}" stroke="#111" stroke-width="0.7" />`
    );
    dims.push(dimTick(dimX, yTop));
    if (idx === 0) {
      dims.push(
        `<line x1="${x0 + drawW}" y1="${curBottom.toFixed(1)}" x2="${dimX + 6}" y2="${curBottom.toFixed(1)}" stroke="#111" stroke-width="0.7" />`
      );
      dims.push(dimTick(dimX, curBottom));
    }
    const mmText = fmtMm(l.thickness);
    dims.push(
      `<text x="${dimX + 8}" y="${(cy + 3.5).toFixed(1)}" font-size="9.5" font-family="Times New Roman, serif" fill="#111">${esc(mmText)}</text>`
    );

    // Номер слоя слева
    const numLabel = l.isVaporBarrier ? 'ПИ' : String(idx + 1);
    shapes.push(`
      <line x1="${x0 - 30}" y1="${cy.toFixed(1)}" x2="${x0 + 8}" y2="${cy.toFixed(1)}" stroke="#111" stroke-width="0.85" />
      <circle cx="${x0 + 8}" cy="${cy.toFixed(1)}" r="2" fill="#111" />
      <text x="${x0 - 34}" y="${(cy + 3.5).toFixed(1)}" text-anchor="end" font-size="11" font-weight="bold" font-family="Times New Roman, serif" fill="#111">${esc(numLabel)}</text>
    `);

    const shortMat = (l.materialName || l.name).length > 30
      ? `${(l.materialName || l.name).slice(0, 29)}…`
      : (l.materialName || l.name);
    legendItems.push(`${numLabel} – ${shortMat} (${mmText} мм)`);
    curBottom = yTop;
  });

  const topY = curBottom;
  const legendX = dimX + 42;
  const legendSvg = legendItems
    .map(
      (txt, i) =>
        `<text x="${legendX}" y="${76 + i * 17}" font-size="9.5" font-family="Times New Roman, serif" fill="#111">${esc(txt)}</text>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  ${SHARED_HATCH_DEFS}
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" />
  <text x="16" y="20" font-size="11.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Схема конструкции покрытия / перекрытия ${esc(roof.construction.id)} (h = ${roof.hollowCore.height} мм, d = ${roof.hollowCore.voidDiameter} мм, рис. 1.2 Шибеко)</text>

  <!-- Направление теплового потока вверх -->
  <line x1="28" y1="${baseBottomY - 10}" x2="28" y2="${topY + 10}" stroke="#111" stroke-width="1.3" marker-end="url(#arrow-black)" />
  <text x="16" y="${((baseBottomY + topY) / 2).toFixed(1)}" font-size="11" font-style="italic" font-family="Times New Roman, serif" fill="#111">q</text>

  <!-- Подписи снаружи / внутри -->
  <text x="${x0 + drawW / 2}" y="${topY - 10}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Снаружи (чердак / наружный воздух, tн = ${esc(fmtComma(roof.design_t_out, 1))} °C)</text>
  <text x="${x0 + drawW / 2}" y="${baseBottomY + 42}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Внутри помещения (tв = ${esc(fmtComma(calc.internalConditions.t_v, 1))} °C)</text>

  ${shapes.join('\n')}
  <line x1="${dimX}" y1="${topY - 6}" x2="${dimX}" y2="${baseBottomY + 6}" stroke="#111" stroke-width="0.9" />
  ${dims.join('\n')}

  <text x="${legendX}" y="56" font-size="10" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Состав слоев (снизу вверх):</text>
  ${legendSvg}
  <text x="${legendX}" y="${84 + legendItems.length * 17}" font-size="9.5" font-family="Times New Roman, serif" fill="#333">Rпл = ${esc(fmtComma(roof.hollowCore.R_slab, 3))} м²·°С/Вт</text>
  <text x="${legendX}" y="${100 + legendItems.length * 17}" font-size="9.5" font-family="Times New Roman, serif" fill="#333">R₁(ребро) = ${esc(fmtComma(roof.hollowCore.R_1_rib, 4))}; R₂(пуст.) = ${esc(fmtComma(roof.hollowCore.R_2_void, 4))}</text>
</svg>`;
}

/**
 * Рис. 4.1 — Конструкция перекрытия над техподпольем (ПТП1–ПТП20, по рис. 1.3 Шибеко)
 */
export function generateBasementSlabDrawingSvg(calc: FullCourseworkCalculation): string {
  const { basement, internalConditions } = calc;
  const W = 680;
  const H = 265;
  const x0 = 90;
  const drawW = 340;
  const topY = 58;

  // Слои ПТП идут сверху вниз (от пола 1-го этажа к подполью), при этом ж/б плита снизу или по порядку слоев
  const heights = basement.layers.map((l) => {
    if (l.isVaporBarrier) return 6;
    const mm = l.thickness * 1000;
    return Math.max(15, Math.min(48, mm * 0.36));
  });

  let curY = topY;
  const shapes: string[] = [];
  const dims: string[] = [];
  const legendItems: string[] = [];
  const dimX = x0 + drawW + 24;

  // В массиве basement.layers слои идут от внутренней стороны (пол 1 этажа) к подполью
  basement.layers.forEach((l, idx) => {
    const h = heights[idx];
    const y0 = curY;
    const y1 = curY + h;
    const cy = (y0 + y1) / 2;
    const isLag = (l.materialName || l.name).toLowerCase().includes('лаг');
    const isIns = !l.isVaporBarrier && (l.name.toLowerCase().includes('утепл') || l.lambda <= 0.08);
    const fill = classifyMaterialHatch(l.materialName || l.name, l.isVaporBarrier, isIns);

    if (isLag) {
      // Воздушная прослойка + деревянные лаги с шагом (как на рис. 1.3 вар. 2, 4 Шибеко)
      shapes.push(
        `<rect x="${x0}" y="${y0.toFixed(1)}" width="${drawW}" height="${h.toFixed(1)}" fill="#ffffff" stroke="#111" stroke-width="1.2" />`
      );
      [0.14, 0.5, 0.86].forEach((pos) => {
        const lx = x0 + drawW * pos - 16;
        shapes.push(
          `<rect x="${lx.toFixed(1)}" y="${y0.toFixed(1)}" width="32" height="${h.toFixed(1)}" fill="url(#hatch-wood)" stroke="#111" stroke-width="1.1" />`
        );
      });
    } else {
      shapes.push(
        `<rect x="${x0}" y="${y0.toFixed(1)}" width="${drawW}" height="${h.toFixed(1)}" fill="${fill}" stroke="#111" stroke-width="1.2" />`
      );
    }

    dims.push(
      `<line x1="${x0 + drawW}" y1="${y0.toFixed(1)}" x2="${dimX + 6}" y2="${y0.toFixed(1)}" stroke="#111" stroke-width="0.7" />`
    );
    dims.push(dimTick(dimX, y0));
    if (idx === basement.layers.length - 1) {
      dims.push(
        `<line x1="${x0 + drawW}" y1="${y1.toFixed(1)}" x2="${dimX + 6}" y2="${y1.toFixed(1)}" stroke="#111" stroke-width="0.7" />`
      );
      dims.push(dimTick(dimX, y1));
    }
    const mmText = fmtMm(l.thickness);
    dims.push(
      `<text x="${dimX + 8}" y="${(cy + 3.5).toFixed(1)}" font-size="9.5" font-family="Times New Roman, serif" fill="#111">${esc(mmText)}</text>`
    );

    const numLabel = l.isVaporBarrier ? 'ПИ' : String(idx + 1);
    shapes.push(`
      <line x1="${x0 - 28}" y1="${cy.toFixed(1)}" x2="${x0 + 8}" y2="${cy.toFixed(1)}" stroke="#111" stroke-width="0.85" />
      <circle cx="${x0 + 8}" cy="${cy.toFixed(1)}" r="2" fill="#111" />
      <text x="${x0 - 32}" y="${(cy + 3.5).toFixed(1)}" text-anchor="end" font-size="11" font-weight="bold" font-family="Times New Roman, serif" fill="#111">${esc(numLabel)}</text>
    `);

    const shortMat = (l.materialName || l.name).length > 31
      ? `${(l.materialName || l.name).slice(0, 30)}…`
      : (l.materialName || l.name);
    legendItems.push(`${numLabel} – ${shortMat} (${mmText} мм)`);
    curY = y1;
  });

  const bottomY = curY;
  const legendX = dimX + 42;
  const legendSvg = legendItems
    .map(
      (txt, i) =>
        `<text x="${legendX}" y="${76 + i * 16}" font-size="9.5" font-family="Times New Roman, serif" fill="#111">${esc(txt)}</text>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  ${SHARED_HATCH_DEFS}
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" />
  <text x="16" y="20" font-size="11.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Схема конструкции перекрытия над техподпольем ${esc(basement.construction.id)} (по рис. 1.3 Шибеко)</text>

  <!-- Направление теплового потока вниз -->
  <line x1="28" y1="${topY + 6}" x2="28" y2="${bottomY - 6}" stroke="#111" stroke-width="1.3" marker-end="url(#arrow-black)" />
  <text x="16" y="${((topY + bottomY) / 2).toFixed(1)}" font-size="11" font-style="italic" font-family="Times New Roman, serif" fill="#111">q</text>

  <text x="${x0 + drawW / 2}" y="${topY - 10}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Помещение 1-го этажа (tв = ${esc(fmtComma(internalConditions.t_v, 1))} °C)</text>
  <text x="${x0 + drawW / 2}" y="${bottomY + 20}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Техническое подполье (tп = ${esc(fmtComma(basement.crawlSpaceTemp_t_p, 2))} °C, φп = ${basement.crawlSpaceRH}%)</text>

  ${shapes.join('\n')}
  <line x1="${dimX}" y1="${topY - 6}" x2="${dimX}" y2="${bottomY + 6}" stroke="#111" stroke-width="0.9" />
  ${dims.join('\n')}

  <text x="${legendX}" y="56" font-size="10" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Экспликация слоев (сверху вниз):</text>
  ${legendSvg}
</svg>`;
}

/**
 * Рис. 4.2 — Приведенный план подвала L × B, отметки углов цоколя и разбиение на 4 зоны пола (СП 2.04.01 Прил. К.1)
 */
export function generateBasementPlanZonesSvg(calc: FullCourseworkCalculation): string {
  const tb = calc.basement.thermalBalance;
  const W = 680;
  const H = 265;

  // Левая часть: план L x B с 4 зонами
  const areaX = 64;
  const areaY = 58;
  const maxW = 310;
  const maxH = 152;
  const aspect = Math.max(0.4, Math.min(2.5, tb.longSide / Math.max(1, tb.shortSide)));
  let drawW = maxW;
  let drawH = drawW / aspect;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * aspect;
  }
  const rx = areaX + (maxW - drawW) / 2;
  const ry = areaY + (maxH - drawH) / 2;
  const sx = drawW / Math.max(1, tb.longSide);
  const sy = drawH / Math.max(1, tb.shortSide);

  const w1 = tb.zones[0]?.floorStripWidth ?? 0;
  const w2 = tb.zones[1]?.floorStripWidth ?? 0;
  const w3 = tb.zones[2]?.floorStripWidth ?? 0;
  const insetBox = (m: number) => {
    const x1 = rx + (tb.activeWalls.left ? m * sx : 0);
    const y1 = ry + (tb.activeWalls.top ? m * sy : 0);
    const x2 = rx + drawW - (tb.activeWalls.right ? m * sx : 0);
    const y2 = ry + drawH - (tb.activeWalls.bottom ? m * sy : 0);
    if (x2 <= x1 || y2 <= y1) return null;
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  };
  const b1 = insetBox(w1);
  const b2 = insetBox(w1 + w2);
  const b3 = insetBox(w1 + w2 + w3);

  // Правая часть: разрез стены цоколя и начала 1-й зоны
  const secX = 450;
  const secTop = 64;
  const wallH = 112;
  const groundY = secTop + Math.min(wallH - 18, Math.max(18, (tb.h_plinth_avg / Math.max(0.5, tb.basementHeight)) * wallH));
  const floorY = secTop + wallH;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  ${SHARED_HATCH_DEFS}
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" />
  <text x="16" y="20" font-size="11.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Приведенный план подвала (${esc(fmtComma(tb.longSide, 1))} × ${esc(fmtComma(tb.shortSide, 2))} м), разбиение на 4 зоны и разрез цоколя (Прил. К.1)</text>

  <!-- Зоны плана -->
  <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${drawW.toFixed(1)}" height="${drawH.toFixed(1)}" fill="#f1f5f9" stroke="none" />
  ${b1 ? `<rect x="${b1.x.toFixed(1)}" y="${b1.y.toFixed(1)}" width="${b1.w.toFixed(1)}" height="${b1.h.toFixed(1)}" fill="#e2e8f0" stroke="#334155" stroke-width="0.8" stroke-dasharray="3 2" />` : ''}
  ${b2 ? `<rect x="${b2.x.toFixed(1)}" y="${b2.y.toFixed(1)}" width="${b2.w.toFixed(1)}" height="${b2.h.toFixed(1)}" fill="#f8fafc" stroke="#334155" stroke-width="0.8" stroke-dasharray="3 2" />` : ''}
  ${b3 ? `<rect x="${b3.x.toFixed(1)}" y="${b3.y.toFixed(1)}" width="${b3.w.toFixed(1)}" height="${b3.h.toFixed(1)}" fill="#ffffff" stroke="#111" stroke-width="0.9" />` : ''}

  <!-- 4 стены (толстая сплошная — наружная несущая, тонкая пунктирная — смежная/ненесущая) -->
  <line x1="${rx.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(rx + drawW).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#111" stroke-width="${tb.activeWalls.top ? 2.6 : 1}" stroke-dasharray="${tb.activeWalls.top ? '' : '5 4'}" />
  <line x1="${(rx + drawW).toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(rx + drawW).toFixed(1)}" y2="${(ry + drawH).toFixed(1)}" stroke="#111" stroke-width="${tb.activeWalls.right ? 2.6 : 1}" stroke-dasharray="${tb.activeWalls.right ? '' : '5 4'}" />
  <line x1="${rx.toFixed(1)}" y1="${(ry + drawH).toFixed(1)}" x2="${(rx + drawW).toFixed(1)}" y2="${(ry + drawH).toFixed(1)}" stroke="#111" stroke-width="${tb.activeWalls.bottom ? 2.6 : 1}" stroke-dasharray="${tb.activeWalls.bottom ? '' : '5 4'}" />
  <line x1="${rx.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${(ry + drawH).toFixed(1)}" stroke="#111" stroke-width="${tb.activeWalls.left ? 2.6 : 1}" stroke-dasharray="${tb.activeWalls.left ? '' : '5 4'}" />

  <!-- Отметки углов -->
  <text x="${(rx - 5).toFixed(1)}" y="${(ry - 8).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="Times New Roman, serif" fill="#111">h₁=${esc(fmtComma(tb.cornerHeights.tl, 2))}</text>
  <text x="${(rx + drawW + 5).toFixed(1)}" y="${(ry - 8).toFixed(1)}" text-anchor="start" font-size="9.5" font-family="Times New Roman, serif" fill="#111">h₂=${esc(fmtComma(tb.cornerHeights.tr, 2))}</text>
  <text x="${(rx + drawW + 5).toFixed(1)}" y="${(ry + drawH + 14).toFixed(1)}" text-anchor="start" font-size="9.5" font-family="Times New Roman, serif" fill="#111">h₃=${esc(fmtComma(tb.cornerHeights.br, 2))}</text>
  <text x="${(rx - 5).toFixed(1)}" y="${(ry + drawH + 14).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="Times New Roman, serif" fill="#111">h₄=${esc(fmtComma(tb.cornerHeights.bl, 2))}</text>

  <!-- Размеры сторон -->
  <text x="${(rx + drawW / 2).toFixed(1)}" y="${(ry - 9).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="bold" font-family="Times New Roman, serif" fill="#111">L = ${esc(fmtComma(tb.longSide, 1))} м</text>
  <text x="${(rx + drawW / 2).toFixed(1)}" y="${(ry + drawH + 15).toFixed(1)}" text-anchor="middle" font-size="10" font-family="Times New Roman, serif" fill="#111">Fпол = ${esc(fmtComma(tb.floorArea, 1))} м² (w₁ = ${esc(fmtComma(w1, 2))} м)</text>
  <text x="${(rx - 14).toFixed(1)}" y="${(ry + drawH / 2).toFixed(1)}" text-anchor="middle" font-size="10" font-family="Times New Roman, serif" fill="#111" transform="rotate(-90 ${(rx - 14).toFixed(1)} ${(ry + drawH / 2).toFixed(1)})">B = ${esc(fmtComma(tb.shortSide, 2))} м</text>

  <!-- Номера зон I–IV -->
  <text x="${(rx + 9).toFixed(1)}" y="${(ry + 13).toFixed(1)}" font-size="9.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">I</text>
  ${b1 ? `<text x="${(b1.x + 8).toFixed(1)}" y="${(b1.y + 12).toFixed(1)}" font-size="9.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">II</text>` : ''}
  ${b2 ? `<text x="${(b2.x + 8).toFixed(1)}" y="${(b2.y + 12).toFixed(1)}" font-size="9.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">III</text>` : ''}
  ${b3 ? `<text x="${(b3.x + b3.w / 2).toFixed(1)}" y="${(b3.y + b3.h / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="bold" font-family="Times New Roman, serif" fill="#111">IV</text>` : ''}

  <!-- Разрез цоколя и начала I зоны справа -->
  <text x="${secX + 95}" y="48" text-anchor="middle" font-size="10" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Разрез цоколя и I зоны</text>
  <!-- Грунт -->
  <rect x="${secX}" y="${groundY.toFixed(1)}" width="46" height="${(floorY - groundY + 26).toFixed(1)}" fill="url(#hatch-soil)" stroke="none" />
  <line x1="${secX - 4}" y1="${groundY.toFixed(1)}" x2="${secX + 46}" y2="${groundY.toFixed(1)}" stroke="#111" stroke-width="1.3" />
  <text x="${secX + 20}" y="${(groundY - 5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-family="Times New Roman, serif" fill="#111">ур. земли</text>
  <!-- Стена цоколя -->
  <rect x="${secX + 46}" y="${secTop}" width="24" height="${wallH + 14}" fill="url(#hatch-concrete)" stroke="#111" stroke-width="1.2" />
  <!-- Перекрытие ПТП сверху и пол подвала снизу -->
  <rect x="${secX + 46}" y="${secTop - 12}" width="150" height="12" fill="url(#hatch-concrete)" stroke="#111" stroke-width="1.1" />
  <rect x="${secX + 70}" y="${floorY}" width="126" height="14" fill="url(#hatch-plaster)" stroke="#111" stroke-width="1.1" />
  <!-- Подписи высот Hпод, hцок, h1.ст, w1 -->
  <text x="${secX + 135}" y="${secTop + 26}" text-anchor="middle" font-size="9.5" font-family="Times New Roman, serif" fill="#111">Hпод = ${esc(fmtComma(tb.basementHeight, 2))} м</text>
  <text x="${secX + 135}" y="${secTop + 42}" text-anchor="middle" font-size="9.5" font-family="Times New Roman, serif" fill="#111">hцок.ср = ${esc(fmtComma(tb.h_plinth_avg, 2))} м</text>
  <text x="${secX + 135}" y="${secTop + 58}" text-anchor="middle" font-size="9.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">h₁.ст = ${esc(fmtComma(tb.zone1WallHeight, 2))} м</text>
  <text x="${secX + 135}" y="${secTop + 74}" text-anchor="middle" font-size="9.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">w₁ = ${esc(fmtComma(w1, 2))} м</text>
  <!-- Зона 1 на полу -->
  <line x1="${secX + 70}" y1="${floorY + 26}" x2="${secX + 130}" y2="${floorY + 26}" stroke="#111" stroke-width="1" />
  ${dimTick(secX + 70, floorY + 26)}
  ${dimTick(secX + 130, floorY + 26)}
  <text x="${secX + 100}" y="${floorY + 38}" text-anchor="middle" font-size="9" font-family="Times New Roman, serif" fill="#111">w₁ = ${esc(fmtComma(w1, 2))} м</text>
  <text x="${secX + 162}" y="${floorY + 38}" text-anchor="middle" font-size="9" font-family="Times New Roman, serif" fill="#111">w₂ = 2,0 м →</text>

  <text x="16" y="${H - 8}" font-size="9" font-family="Times New Roman, serif" fill="#333">Примечание: сплошной толстой линией показаны наружные несущие стены (учитываются в Fцок и зонах I–IV); пунктирной — смежные (исключены).</text>
</svg>`;
}

/**
 * Рис. 5.1 — Конструктивная схема оконного блока (Вариант I или II по рис. 6.1–6.2 Шибеко)
 */
export function generateWindowDrawingSvg(calc: FullCourseworkCalculation): string {
  const win = calc.window;
  const d = win.windowDef.dim;
  const W = 680;
  const H = 310;

  const ox = 84;
  const oy = 52;
  const boxW = 240;
  const boxH = Math.round(boxW * Math.min(1.15, Math.max(0.72, d.H / Math.max(400, d.B))));
  const sX = boxW / d.B;
  const sY = boxH / d.H;

  const isVar2 = win.windowDef.typeScheme === 'II';
  const b1p = Math.max(10, (d.b1_prime ?? d.b1) * sX);
  const b1 = Math.max(7, d.b1 * sX);
  const b2 = Math.max(10, d.b2 * sX);
  const b4 = Math.max(9, d.b4 * sX);

  const glassLeftW = Math.max(42, (d.b3_prime || d.B * 0.42) * sX);
  const impostX = ox + b1p + glassLeftW;
  const sashX = impostX + b4;
  const sashW = Math.max(54, ox + boxW - b1 - sashX);

  const innerFrameSvg = isVar2
    ? `
      <!-- Вариант II: левая глухая + правая открывающаяся створка -->
      <!-- Наружная коробка -->
      <rect x="${ox}" y="${oy}" width="${boxW}" height="${boxH}" fill="#e2e8f0" stroke="#111" stroke-width="1.4" />
      <!-- Левое стекло (уч. I — глухая часть) -->
      <rect x="${(ox + b1p).toFixed(1)}" y="${(oy + b1p).toFixed(1)}" width="${glassLeftW.toFixed(1)}" height="${(boxH - 2 * b1p).toFixed(1)}" fill="#f8fafc" stroke="#111" stroke-width="1.1" />
      <line x1="${(ox + b1p + 12).toFixed(1)}" y1="${(oy + b1p + 28).toFixed(1)}" x2="${(ox + b1p + 30).toFixed(1)}" y2="${(oy + b1p + 10).toFixed(1)}" stroke="#64748b" stroke-width="0.8" />
      <line x1="${(ox + b1p + 18).toFixed(1)}" y1="${(oy + b1p + 34).toFixed(1)}" x2="${(ox + b1p + 38).toFixed(1)}" y2="${(oy + b1p + 14).toFixed(1)}" stroke="#64748b" stroke-width="0.8" />
      <text x="${(ox + b1p + glassLeftW / 2).toFixed(1)}" y="${(oy + boxH / 2 + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="bold" font-family="Times New Roman, serif" fill="#111">I</text>
      <!-- Импост (уч. 5) -->
      <rect x="${impostX.toFixed(1)}" y="${(oy + b1p).toFixed(1)}" width="${b4.toFixed(1)}" height="${(boxH - 2 * b1p).toFixed(1)}" fill="#cbd5e1" stroke="#111" stroke-width="1.1" />
      <!-- Правая створка (уч. 6, 7, 8, 9) -->
      <rect x="${sashX.toFixed(1)}" y="${(oy + b1).toFixed(1)}" width="${sashW.toFixed(1)}" height="${(boxH - 2 * b1).toFixed(1)}" fill="#cbd5e1" stroke="#111" stroke-width="1.2" />
      <!-- Правое стекло (уч. II — открывающаяся часть) -->
      <rect x="${(sashX + b2).toFixed(1)}" y="${(oy + b1 + b2).toFixed(1)}" width="${Math.max(24, sashW - 2 * b2).toFixed(1)}" height="${Math.max(30, boxH - 2 * (b1 + b2)).toFixed(1)}" fill="#f8fafc" stroke="#111" stroke-width="1.1" />
      <!-- Линии открывания створки -->
      <polyline points="${(sashX + sashW - b2).toFixed(1)},${(oy + b1 + b2).toFixed(1)} ${(sashX + b2).toFixed(1)},${(oy + boxH / 2).toFixed(1)} ${(sashX + sashW - b2).toFixed(1)},${(oy + boxH - b1 - b2).toFixed(1)}" fill="none" stroke="#64748b" stroke-width="0.7" stroke-dasharray="4 3" />
      <text x="${(sashX + sashW / 2).toFixed(1)}" y="${(oy + boxH / 2 + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="bold" font-family="Times New Roman, serif" fill="#111">II</text>
      <!-- Номера участков профиля -->
      <text x="${(ox + b1p + glassLeftW / 2).toFixed(1)}" y="${(oy + b1p * 0.78).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">1'</text>
      <text x="${(sashX + sashW / 2).toFixed(1)}" y="${(oy + b1 * 0.85).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="bold" font-family="Times New Roman, serif" fill="#111">1''</text>
      <text x="${(ox + b1p + glassLeftW / 2).toFixed(1)}" y="${(oy + boxH - 2).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">2'</text>
      <text x="${(sashX + sashW / 2).toFixed(1)}" y="${(oy + boxH - 1.5).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="bold" font-family="Times New Roman, serif" fill="#111">2''</text>
      <text x="${(ox + b1p / 2).toFixed(1)}" y="${(oy + boxH / 2).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">3</text>
      <text x="${(ox + boxW - b1 / 2).toFixed(1)}" y="${(oy + boxH / 2).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="bold" font-family="Times New Roman, serif" fill="#111">4</text>
      <text x="${(impostX + b4 / 2).toFixed(1)}" y="${(oy + boxH / 2).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">5</text>
      <text x="${(sashX + sashW / 2).toFixed(1)}" y="${(oy + b1 + b2 * 0.8).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="bold" font-family="Times New Roman, serif" fill="#111">6</text>
      <text x="${(sashX + sashW / 2).toFixed(1)}" y="${(oy + boxH - b1 - 2).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="bold" font-family="Times New Roman, serif" fill="#111">7</text>
    `
    : `
      <!-- Вариант I: двухстворчатое окно с двумя открывающимися створками -->
      <rect x="${ox}" y="${oy}" width="${boxW}" height="${boxH}" fill="#e2e8f0" stroke="#111" stroke-width="1.4" />
      <rect x="${(ox + b1).toFixed(1)}" y="${(oy + b1).toFixed(1)}" width="${((boxW - 2 * b1 - b4) / 2).toFixed(1)}" height="${(boxH - 2 * b1).toFixed(1)}" fill="#cbd5e1" stroke="#111" stroke-width="1.1" />
      <rect x="${(ox + b1 + b2).toFixed(1)}" y="${(oy + b1 + b2).toFixed(1)}" width="${Math.max(20, (boxW - 2 * b1 - b4) / 2 - 2 * b2).toFixed(1)}" height="${Math.max(24, boxH - 2 * (b1 + b2)).toFixed(1)}" fill="#f8fafc" stroke="#111" stroke-width="1.1" />
      <rect x="${(ox + boxW / 2 - b4 / 2).toFixed(1)}" y="${(oy + b1).toFixed(1)}" width="${b4.toFixed(1)}" height="${(boxH - 2 * b1).toFixed(1)}" fill="#cbd5e1" stroke="#111" stroke-width="1.1" />
      <rect x="${(ox + boxW / 2 + b4 / 2).toFixed(1)}" y="${(oy + b1).toFixed(1)}" width="${((boxW - 2 * b1 - b4) / 2).toFixed(1)}" height="${(boxH - 2 * b1).toFixed(1)}" fill="#cbd5e1" stroke="#111" stroke-width="1.1" />
      <rect x="${(ox + boxW / 2 + b4 / 2 + b2).toFixed(1)}" y="${(oy + b1 + b2).toFixed(1)}" width="${Math.max(20, (boxW - 2 * b1 - b4) / 2 - 2 * b2).toFixed(1)}" height="${Math.max(24, boxH - 2 * (b1 + b2)).toFixed(1)}" fill="#f8fafc" stroke="#111" stroke-width="1.1" />
      <text x="${(ox + boxW * 0.27).toFixed(1)}" y="${(oy + boxH / 2 + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="bold" font-family="Times New Roman, serif" fill="#111">I</text>
      <text x="${(ox + boxW * 0.73).toFixed(1)}" y="${(oy + boxH / 2 + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="bold" font-family="Times New Roman, serif" fill="#111">II</text>
      <text x="${(ox + boxW / 2).toFixed(1)}" y="${(oy + boxH / 2).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">5</text>
    `;

  const infoX = ox + boxW + 40;
  const infoLines = [
    `Оконный блок: ${win.windowDef.id} (Вариант ${win.windowDef.typeScheme})`,
    `Профиль: ${win.windowDef.profileSystem}`,
    `Стеклопакет: ${win.windowDef.glazingType}`,
    `Габариты H × B: ${d.H} × ${d.B} мм`,
    `Коробка: b₁ = ${d.b1} мм${isVar2 ? `, b₁' = ${d.b1_prime} мм` : ''}`,
    `Створка: b₂ = ${d.b2} мм; импост: b₄ = ${d.b4} мм`,
    `Площадь окна Fок = ${fmtComma(win.area_total, 4)} м²`,
    `Светопрозр. Fсв = ${fmtComma(win.area_transparent, 4)} м² (Rсв = ${fmtComma(win.R_transparent, 2)})`,
    `Непрозр. Fнепр = ${fmtComma(win.area_opaque, 4)} м² (Rнепр = ${fmtComma(win.R_opaque, 2)})`,
    `Приведенное Rт.ок = ${fmtComma(win.R_actual, 2)} м²·°С/Вт`,
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  ${SHARED_HATCH_DEFS}
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" />
  <text x="16" y="20" font-size="11.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Конструктивная схема оконного блока ${esc(win.windowDef.id)} (Вариант ${esc(win.windowDef.typeScheme)}, по рис. 6.1–6.2 Шибеко)</text>

  ${innerFrameSvg}

  <!-- Габаритный размер H слева -->
  <line x1="${ox - 28}" y1="${oy}" x2="${ox}" y2="${oy}" stroke="#111" stroke-width="0.7" />
  <line x1="${ox - 28}" y1="${oy + boxH}" x2="${ox}" y2="${oy + boxH}" stroke="#111" stroke-width="0.7" />
  <line x1="${ox - 22}" y1="${oy - 5}" x2="${ox - 22}" y2="${oy + boxH + 5}" stroke="#111" stroke-width="0.9" />
  ${dimTick(ox - 22, oy)}
  ${dimTick(ox - 22, oy + boxH)}
  <text x="${ox - 30}" y="${oy + boxH / 2}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111" transform="rotate(-90 ${ox - 30} ${oy + boxH / 2})">H = ${d.H} мм</text>

  <!-- Габаритный размер B снизу -->
  <line x1="${ox}" y1="${oy + boxH}" x2="${ox}" y2="${oy + boxH + 26}" stroke="#111" stroke-width="0.7" />
  <line x1="${ox + boxW}" y1="${oy + boxH}" x2="${ox + boxW}" y2="${oy + boxH + 26}" stroke="#111" stroke-width="0.7" />
  <line x1="${ox - 5}" y1="${oy + boxH + 20}" x2="${ox + boxW + 5}" y2="${oy + boxH + 20}" stroke="#111" stroke-width="0.9" />
  ${dimTick(ox, oy + boxH + 20)}
  ${dimTick(ox + boxW, oy + boxH + 20)}
  <text x="${ox + boxW / 2}" y="${oy + boxH + 15}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">B = ${d.B} мм</text>

  <!-- Параметры справа -->
  <text x="${infoX}" y="${oy + 12}" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Характеристики оконного блока:</text>
  ${infoLines
    .map(
      (line, i) =>
        `<text x="${infoX}" y="${oy + 32 + i * 18}" font-size="9.8" font-family="Times New Roman, serif" fill="#111">${esc(line)}</text>`
    )
    .join('\n')}
</svg>`;
}

/**
 * Рис. 5.2 — Расчетная схема здания к определению воздухопроницаемости окон (по рис. 6.4 Шибеко)
 */
export function generateBuildingAirflowDrawingSvg(calc: FullCourseworkCalculation): string {
  const win = calc.window;
  const N = calc.cipher.floorsCount;
  const W = 680;
  const H = 280;

  const bx = 180;
  const bw = 155;
  const groundY = 242;
  const bldgH = 160;
  const topRoofY = groundY - bldgH;
  const plinthH = 16;
  const atticH = win.hasAttic ? 16 : 0;
  const shaftH = 14;
  const floorsAreaH = bldgH - plinthH - atticH;
  const floorsToDraw = Math.min(N, 7);
  const floorStep = floorsAreaH / floorsToDraw;

  const floorsSvg: string[] = [];
  for (let i = 0; i < floorsToDraw; i++) {
    const fy = groundY - plinthH - (i + 1) * floorStep;
    floorsSvg.push(
      `<line x1="${bx}" y1="${fy.toFixed(1)}" x2="${bx + bw}" y2="${fy.toFixed(1)}" stroke="#334155" stroke-width="0.7" stroke-dasharray="4 2" />`
    );
    // Окно на фасаде
    floorsSvg.push(
      `<rect x="${bx - 2}" y="${(fy + floorStep * 0.22).toFixed(1)}" width="5" height="${(floorStep * 0.52).toFixed(1)}" fill="#ffffff" stroke="#111" stroke-width="1" />`
    );
  }

  const infoX = bx + bw + 95;
  const rightNotes = [
    `Число этажей: N = ${N}; Hэт = ${fmtComma(win.floorHeight, 2)} м`,
    `Высота цоколя: hцок = ${fmtComma(win.h_plinth, 2)} м`,
    win.hasAttic
      ? `Чердак: +2,0 м; вентшахта: +${fmtComma(win.shaftHeight, 1)} м`
      : `Без чердака (0 м); вентшахта: +${fmtComma(win.shaftHeight, 1)} м`,
    `Высота: H = ${fmtComma(win.h_plinth, 2)}+${N}·${fmtComma(win.floorHeight, 2)}${win.hasAttic ? '+2,0' : ''}+${fmtComma(win.shaftHeight, 1)} = ${fmtComma(win.H_building, 2)} м`,
    `Ширина (глубина): d = ${fmtComma(win.buildingDepth, 2)} м`,
    `Отношение H/d = ${fmtComma(win.H_over_d, 2)}`,
    `Наветр. cн = +${fmtComma(win.c_n, 2)}; подветр. cп = ${fmtComma(win.c_p, 4)}`,
    `Перепад Δc = cн − cп = ${fmtComma(win.delta_c, 4)}`,
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  ${SHARED_HATCH_DEFS}
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" />
  <text x="16" y="20" font-size="11.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Расчетная схема здания для определения воздухопроницаемости окон (по рис. 6.4 Шибеко)</text>

  <!-- Земля -->
  <line x1="${bx - 80}" y1="${groundY}" x2="${bx + bw + 65}" y2="${groundY}" stroke="#111" stroke-width="1.5" />
  <rect x="${bx - 80}" y="${groundY}" width="${bw + 145}" height="10" fill="url(#hatch-soil)" />

  <!-- Вентшахта -->
  <rect x="${bx + bw * 0.42}" y="${topRoofY - shaftH}" width="24" height="${shaftH}" fill="#e2e8f0" stroke="#111" stroke-width="1.1" />
  <!-- Контур здания -->
  <rect x="${bx}" y="${topRoofY}" width="${bw}" height="${bldgH}" fill="#f8fafc" stroke="#111" stroke-width="1.4" />
  ${win.hasAttic ? `<!-- Чердак -->\n  <rect x="${bx}" y="${topRoofY}" width="${bw}" height="${atticH}" fill="#e2e8f0" stroke="#111" stroke-width="1" />` : ''}
  <!-- Цоколь -->
  <rect x="${bx}" y="${groundY - plinthH}" width="${bw}" height="${plinthH}" fill="url(#hatch-concrete)" stroke="#111" stroke-width="1.1" />
  ${floorsSvg.join('\n')}

  <!-- Ветровой напор слева (c_н) -->
  <line x1="${bx - 72}" y1="${topRoofY + 45}" x2="${bx - 12}" y2="${topRoofY + 45}" stroke="#111" stroke-width="1.3" marker-end="url(#arrow-black)" />
  <line x1="${bx - 72}" y1="${topRoofY + 85}" x2="${bx - 12}" y2="${topRoofY + 85}" stroke="#111" stroke-width="1.3" marker-end="url(#arrow-black)" />
  <line x1="${bx - 72}" y1="${topRoofY + 125}" x2="${bx - 12}" y2="${topRoofY + 125}" stroke="#111" stroke-width="1.3" marker-end="url(#arrow-black)" />
  <text x="${bx - 42}" y="${topRoofY + 36}" text-anchor="middle" font-size="10" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Ветер vср</text>
  <text x="${bx - 42}" y="${topRoofY + 64}" text-anchor="middle" font-size="9.5" font-family="Times New Roman, serif" fill="#111">cн = +${esc(fmtComma(win.c_n, 1))}</text>

  <!-- Подветренная сторона справа (c_п) -->
  <line x1="${bx + bw + 10}" y1="${topRoofY + 75}" x2="${bx + bw + 58}" y2="${topRoofY + 75}" stroke="#111" stroke-width="1.1" stroke-dasharray="4 2" marker-end="url(#arrow-black)" />
  <text x="${bx + bw + 34}" y="${topRoofY + 67}" text-anchor="middle" font-size="9.5" font-family="Times New Roman, serif" fill="#111">cп=${esc(fmtComma(win.c_p, 2))}</text>

  <!-- Размер общей высоты H -->
  <line x1="${bx - 105}" y1="${topRoofY - shaftH}" x2="${bx + bw * 0.42}" y2="${topRoofY - shaftH}" stroke="#111" stroke-width="0.6" stroke-dasharray="3 2" />
  <line x1="${bx - 96}" y1="${topRoofY - shaftH - 4}" x2="${bx - 96}" y2="${groundY + 4}" stroke="#111" stroke-width="0.9" />
  ${dimTick(bx - 96, topRoofY - shaftH)}
  ${dimTick(bx - 96, groundY)}
  <text x="${bx - 104}" y="${((topRoofY - shaftH + groundY) / 2).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111" transform="rotate(-90 ${bx - 104} ${((topRoofY - shaftH + groundY) / 2).toFixed(1)})">H = ${esc(fmtComma(win.H_building, 2))} м</text>

  <!-- Размер глубины d снизу -->
  <line x1="${bx}" y1="${groundY + 12}" x2="${bx}" y2="${groundY + 28}" stroke="#111" stroke-width="0.7" />
  <line x1="${bx + bw}" y1="${groundY + 12}" x2="${bx + bw}" y2="${groundY + 28}" stroke="#111" stroke-width="0.7" />
  <line x1="${bx - 5}" y1="${groundY + 22}" x2="${bx + bw + 5}" y2="${groundY + 22}" stroke="#111" stroke-width="0.9" />
  ${dimTick(bx, groundY + 22)}
  ${dimTick(bx + bw, groundY + 22)}
  <text x="${bx + bw / 2}" y="${groundY + 19}" text-anchor="middle" font-size="10" font-weight="bold" font-family="Times New Roman, serif" fill="#111">d = ${esc(fmtComma(win.buildingDepth, 2))} м</text>

  <!-- Подписи h1, hN -->
  <text x="${bx + bw / 2}" y="${groundY - 4}" text-anchor="middle" font-size="8.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">hцок = ${esc(fmtComma(win.h_plinth, 2))} м</text>
  ${win.hasAttic ? `<text x="${bx + bw / 2}" y="${topRoofY + 11}" text-anchor="middle" font-size="8.5" font-family="Times New Roman, serif" fill="#111">Чердак 2,0 м</text>` : ''}

  <!-- Блок данных справа -->
  <text x="${infoX}" y="54" font-size="10.5" font-weight="bold" font-family="Times New Roman, serif" fill="#111">Геометрия и аэродинамика:</text>
  ${rightNotes
    .map(
      (txt, i) =>
        `<text x="${infoX}" y="${74 + i * 19}" font-size="9.8" font-family="Times New Roman, serif" fill="#111">${esc(txt)}</text>`
    )
    .join('\n')}
</svg>`;
}

/**
 * Растеризация SVG-чертежа в PNG (Uint8Array) для вставки в Microsoft Word (.docx).
 * В Node-окружении (без DOM Canvas) безопасно возвращает null.
 */
export async function svgToPngBytes(
  svgMarkup: string,
  widthPx = 1100,
  heightPx = 460
): Promise<Uint8Array | null> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return null;
  }
  return new Promise((resolve) => {
    try {
      const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = widthPx;
          canvas.height = heightPx;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(null);
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, widthPx, heightPx);
          ctx.drawImage(img, 0, 0, widthPx, heightPx);
          canvas.toBlob(async (blob) => {
            URL.revokeObjectURL(url);
            if (!blob) {
              resolve(null);
              return;
            }
            const buf = await blob.arrayBuffer();
            resolve(new Uint8Array(buf));
          }, 'image/png');
        } catch {
          URL.revokeObjectURL(url);
          resolve(null);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

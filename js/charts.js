/**
 * Motor vetorial SVG e gráficos interativos do Relatório DECOM (57ª Legislatura).
 * Inclui os 4 visuais originais aprimorados e os 5 novos gráficos analíticos.
 */
window.DECOM_CHARTS = (function () {
  const NS = "http://www.w3.org/2000/svg";
  let gradCounter = 0;

  function uid(prefix) {
    gradCounter += 1;
    return `${prefix}-${gradCounter}`;
  }

  function fmtInt(n) {
    if (n === null || n === undefined || Number.isNaN(n)) return "—";
    return Math.round(n).toLocaleString("pt-BR");
  }

  function fmtDec(n, digits = 2) {
    return Number(n).toLocaleString("pt-BR", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function fmtSigned(n) {
    return `${n > 0 ? "+" : ""}${n}`;
  }

  function computeNiceAxis(values, options = {}) {
    const {
      tickCount = 4,
      minFloor = null,
      includeZero = false,
      padTopRatio = 0.22,
      padBottomRatio = 0.16
    } = options;

    const valid = (values || []).filter((v) => typeof v === "number" && !Number.isNaN(v));
    if (valid.length === 0) {
      return { yMin: 0, yMax: 100, yTicks: [0, 25, 50, 75, 100] };
    }

    let dataMin = Math.min(...valid);
    let dataMax = Math.max(...valid);
    if (includeZero) {
      dataMin = Math.min(0, dataMin);
      dataMax = Math.max(0, dataMax);
    }

    const span = dataMax - dataMin || Math.max(Math.abs(dataMax) * 0.2, 1);
    let rawMin = dataMin - span * padBottomRatio;
    let rawMax = dataMax + span * padTopRatio;
    if (minFloor !== null && rawMin < minFloor) {
      rawMin = minFloor;
    }
    if (includeZero && dataMin === 0) {
      rawMin = 0;
    }

    const rawSpan = Math.max(rawMax - rawMin, 1e-6);
    const roughStep = rawSpan / Math.max(tickCount, 2);
    const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
    const residual = roughStep / mag;

    let niceMult = 1;
    if (residual <= 1) niceMult = 1;
    else if (residual <= 1.5) niceMult = 1.5;
    else if (residual <= 2) niceMult = 2;
    else if (residual <= 2.5) niceMult = 2.5;
    else if (residual <= 5) niceMult = 5;
    else niceMult = 10;

    const step = niceMult * mag;
    let yMin = Math.floor(rawMin / step) * step;
    if (minFloor !== null && yMin < minFloor) {
      yMin = minFloor;
    }
    let yMax = Math.ceil(rawMax / step) * step;
    if (yMax - dataMax < span * 0.14) {
      yMax += step * 0.5;
    }
    if (yMax <= yMin) {
      yMax = yMin + step;
    }

    const yTicks = [];
    const startTick = Math.ceil((yMin - 1e-9) / step) * step;
    for (let t = startTick; t <= yMax + 1e-9; t += step) {
      yTicks.push(Number(t.toFixed(6)));
      if (yTicks.length > 10) break;
    }

    return { yMin: Number(yMin.toFixed(6)), yMax: Number(yMax.toFixed(6)), yTicks };
  }

  function el(tag, attrs = {}, text) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showTooltip(event, title, body) {
    const tip = document.getElementById("chart-tooltip");
    if (!tip) return;
    tip.innerHTML = `<strong>${title}</strong><span>${body}</span>`;
    tip.classList.add("is-visible");
    positionTooltip(event);
  }

  function positionTooltip(event) {
    const tip = document.getElementById("chart-tooltip");
    if (!tip) return;
    const x = Math.min(window.innerWidth - 150, Math.max(150, event.clientX));
    const y = Math.max(80, event.clientY);
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }

  function hideTooltip() {
    const tip = document.getElementById("chart-tooltip");
    if (tip) tip.classList.remove("is-visible");
  }

  function bindPointTooltip(target, title, body) {
    target.style.cursor = "pointer";
    target.addEventListener("mouseenter", (e) => showTooltip(e, title, body));
    target.addEventListener("mousemove", positionTooltip);
    target.addEventListener("mouseleave", hideTooltip);
    target.addEventListener("focus", (e) => {
      const r = target.getBoundingClientRect();
      showTooltip({ clientX: r.left + r.width / 2, clientY: r.top }, title, body);
    });
    target.addEventListener("blur", hideTooltip);
  }

  function animateLine(path, delayMs = 40) {
    try {
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
      path.getBoundingClientRect();
      path.classList.add("svg-draw-line");
      setTimeout(() => {
        path.style.strokeDashoffset = "0";
      }, delayMs);
      path.addEventListener(
        "transitionend",
        () => {
          path.style.strokeDasharray = "";
          path.style.strokeDashoffset = "";
        },
        { once: true }
      );
    } catch (_) {
      // Fallback caso o SVG ainda não tenha geometria medida
    }
  }

  /* ------------------------------------------------------------------------
     Gráfico base de linha/área limpa (Gráficos 1, 2, 3 e indicadores derivados)
     ------------------------------------------------------------------------ */
  function buildLineAreaChart(container, config) {
    const {
      points = [],
      color = "#1A6B43",
      dark = false,
      valueFormatter = fmtInt,
      tickFormatter = valueFormatter,
      callout,
      referenceLine = null,
      height = 310,
      axisOptions = {}
    } = config;

    if (!points || points.length === 0) {
      container.innerHTML = "";
      return;
    }

    const autoAxis = computeNiceAxis(
      points.map((p) => p.valor),
      axisOptions
    );
    const yMin = config.yMin !== undefined ? config.yMin : autoAxis.yMin;
    const yMax = config.yMax !== undefined ? config.yMax : autoAxis.yMax;
    const yTicks = config.yTicks !== undefined ? config.yTicks : autoAxis.yTicks;

    const W = 640;
    const H = height;
    const pad = { top: callout ? 56 : 42, right: 34, bottom: 44, left: 58 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const minX = points[0].ano;
    const maxX = points[points.length - 1].ano;
    const xScale = (ano) => {
      if (maxX === minX) return pad.left + plotW / 2;
      return pad.left + 14 + ((ano - minX) / (maxX - minX)) * (plotW - 24);
    };
    const ySpan = Math.max(yMax - yMin, 1e-6);
    const yScale = (val) => pad.top + plotH - ((val - yMin) / ySpan) * plotH;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": config.ariaLabel || "Gráfico de série histórica"
    });

    const defs = el("defs");
    const gradId = uid("area-grad");
    const grad = el("linearGradient", { id: gradId, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
    grad.appendChild(el("stop", { offset: "0%", "stop-color": color, "stop-opacity": dark ? "0.34" : "0.24" }));
    grad.appendChild(el("stop", { offset: "100%", "stop-color": color, "stop-opacity": "0.01" }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    const gridColor = dark ? "rgba(255,255,255,0.1)" : "rgba(29,29,31,0.08)";
    const axisInk = dark ? "#90A499" : "#6E6E73";
    const textInk = dark ? "#F5F5F7" : "#1D1D1F";

    // Linhas horizontais de grade
    yTicks.forEach((tick) => {
      const y = yScale(tick);
      svg.appendChild(el("line", {
        x1: pad.left,
        y1: y,
        x2: W - pad.right,
        y2: y,
        stroke: gridColor,
        "stroke-dasharray": "3 4"
      }));
      svg.appendChild(el("text", {
        x: pad.left - 10,
        y: y + 4,
        "text-anchor": "end",
        fill: axisInk,
        "font-size": "11.5",
        "font-weight": "500"
      }, tickFormatter(tick)));
    });

    // Linha vertical discreta de referência estrutural (opcional)
    if (referenceLine && typeof referenceLine.ano === "number") {
      const rx = xScale(referenceLine.ano);
      const refColor = referenceLine.color || color;
      svg.appendChild(el("line", {
        x1: rx,
        y1: pad.top,
        x2: rx,
        y2: pad.top + plotH,
        stroke: refColor,
        "stroke-opacity": "0.35",
        "stroke-width": "1.4",
        "stroke-dasharray": "4 4"
      }));
      if (referenceLine.texto) {
        svg.appendChild(el("text", {
          x: rx + 6,
          y: pad.top + 14,
          "text-anchor": "start",
          fill: refColor,
          "font-size": "10.5",
          "font-weight": "600"
        }, referenceLine.texto));
      }
    }

    // Área e linha principal
    const coords = points.map((p) => ({ ...p, x: xScale(p.ano), y: yScale(p.valor) }));
    const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

    svg.appendChild(el("path", { d: areaD, fill: `url(#${gradId})` }));

    const linePath = el("path", {
      d: lineD,
      fill: "none",
      stroke: color,
      "stroke-width": "3.2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    });
    svg.appendChild(linePath);
    animateLine(linePath);

    // Callout opcional de marco histórico
    if (callout) {
      const target = coords.find((c) => c.ano === callout.ano);
      if (target) {
        const pillW = 156;
        const bx = Math.min(W - pad.right - pillW, Math.max(pad.left + 8, target.x - pillW / 2));
        const by = Math.max(6, Math.min(pad.top - 26, target.y - 54));
        const pill = el("g");
        pill.appendChild(el("rect", {
          x: bx,
          y: by,
          width: pillW,
          height: 24,
          rx: 12,
          fill: color
        }));
        pill.appendChild(el("text", {
          x: bx + pillW / 2,
          y: by + 16,
          "text-anchor": "middle",
          fill: "#ffffff",
          "font-size": "11",
          "font-weight": "700"
        }, callout.texto));
        svg.appendChild(pill);
      }
    }

    // Pontos e rótulos
    coords.forEach((c) => {
      svg.appendChild(el("text", {
        x: c.x,
        y: pad.top + plotH + 22,
        "text-anchor": "middle",
        fill: axisInk,
        "font-size": "12",
        "font-weight": c.destaque ? "700" : "500"
      }, String(c.ano)));

      svg.appendChild(el("text", {
        x: c.x,
        y: c.y - 12,
        "text-anchor": "middle",
        fill: textInk,
        "font-size": c.destaque ? "13.5" : "12",
        "font-weight": "700"
      }, valueFormatter(c.valor)));

      const dot = el("circle", {
        cx: c.x,
        cy: c.y,
        r: c.destaque ? 6.5 : 5,
        fill: dark ? "#0B1611" : "#ffffff",
        stroke: color,
        "stroke-width": c.destaque ? "3.2" : "2.5",
        tabindex: "0"
      });
      const hit = el("circle", {
        cx: c.x,
        cy: c.y,
        r: 18,
        fill: "transparent"
      });
      bindPointTooltip(hit, `${c.ano} • ${valueFormatter(c.valor)}`, c.nota || "");
      svg.appendChild(dot);
      svg.appendChild(hit);
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  /* ------------------------------------------------------------------------
     Gráficos 1, 2 e 3 + Novo Gráfico 1 (Efeito Tesoura)
     ------------------------------------------------------------------------ */
  function renderComissoesChart(container) {
    const points = window.DECOM_DATA.series.comissoes;
    const first = points[0];
    const last = points[points.length - 1];
    const jumpIdx = points.findIndex((p, i) => i > 0 && p.valor > points[i - 1].valor && p.ano >= 2023);
    const basePoint = jumpIdx > 0 ? points[jumpIdx - 1] : first;
    const jumpPoint = jumpIdx > 0 ? points[jumpIdx] : last;
    const pct = basePoint.valor > 0 ? Math.round(((last.valor - basePoint.valor) / basePoint.valor) * 100) : 0;
    const totalSec = last.valor + (window.DECOM_DATA.meta.secretariasExtras || 0);
    const calloutTexto = jumpPoint.ano === 2023
      ? `Res. 1/2023: ${fmtSigned(pct)}%`
      : `${jumpPoint.ano}: ${fmtSigned(pct)}%`;

    container.innerHTML = `
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Evolução das Comissões Permanentes na Câmara (${first.ano}–${last.ano})</h3>
          <p class="chart-subtitle">Resolução nº 1/2023 promoveu a maior expansão da década</p>
        </div>
        <span class="chart-badge">${fmtInt(basePoint.valor)} → ${fmtInt(last.valor)} (${fmtSigned(pct)}%) • ${fmtInt(totalSec)} secretarias</span>
      </div>
      <div class="chart-svg-wrap" id="stage-svg-slot"></div>
      <p class="chart-caption">Gráfico 1 – Evolução das comissões permanentes na Câmara dos Deputados (${first.ano}–${last.ano}). Com CMO e Parlasul, o DECOM responde por ${fmtInt(totalSec)} Secretarias Executivas.</p>
    `;
    buildLineAreaChart(container.querySelector("#stage-svg-slot"), {
      points,
      axisOptions: { minFloor: 0, tickCount: 4, padTopRatio: 0.25, padBottomRatio: 0.25 },
      color: "#1A6B43",
      callout: { ano: jumpPoint.ano, texto: calloutTexto },
      ariaLabel: `Evolução das comissões permanentes na Câmara dos Deputados de ${first.ano} a ${last.ano}`
    });
  }

  function renderServidoresChart(container) {
    const points = window.DECOM_DATA.series.servidores;
    const first = points[0];
    const legStart = points.find((p) => p.ano === 2023) || first;
    const last = points[points.length - 1];
    const diffLeg = last.valor - legStart.valor;
    const pctLeg = legStart.valor > 0 ? Math.round((diffLeg / legStart.valor) * 100) : 0;
    const diffAll = last.valor - first.valor;
    const pctAll = first.valor > 0 ? Math.round((diffAll / first.valor) * 100) : 0;

    container.innerHTML = `
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Evolução do Total Geral de Servidores Efetivos — DECOM (${first.ano}–${last.ano})</h3>
          <p class="chart-subtitle">Trajetória contínua de redução mesmo com nomeações recentes</p>
        </div>
        <span class="chart-badge is-terracotta">${fmtSigned(diffLeg)} na legislatura (${fmtSigned(pctLeg)}%) • ${fmtSigned(diffAll)} desde ${first.ano} (${fmtSigned(pctAll)}%)</span>
      </div>
      <div class="chart-svg-wrap" id="stage-svg-slot"></div>
      <p class="chart-caption">Gráfico 2 – Evolução do total de servidores efetivos do DECOM (${first.ano}–${last.ano}).</p>
    `;
    buildLineAreaChart(container.querySelector("#stage-svg-slot"), {
      points,
      axisOptions: { minFloor: 0, tickCount: 4, padTopRatio: 0.28, padBottomRatio: 0.18 },
      color: "#C85A32",
      callout: { ano: last.ano, texto: `${fmtSigned(diffAll)} servidores (${fmtSigned(pctAll)}%)` },
      ariaLabel: `Evolução do total de servidores efetivos do DECOM de ${first.ano} a ${last.ano}`
    });
  }

  function renderProposicoesChart(container) {
    const points = window.DECOM_DATA.series.proposicoesAprovadas;
    const first = points[0];
    const last = points[points.length - 1];
    const refPoint = points.find((p) => p.ano === 2022) || points[Math.max(0, points.length - 2)];
    const peak = points.reduce((best, p) => (p.valor >= best.valor ? p : best), points[0]);
    const pctRef = refPoint.valor > 0 ? Math.round(((peak.valor - refPoint.valor) / refPoint.valor) * 100) : 0;
    const pctFirst = first.valor > 0 ? Math.round(((peak.valor - first.valor) / first.valor) * 100) : 0;

    container.innerHTML = `
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Proposições Aprovadas Conclusivamente nas Comissões (${first.ano}–${last.ano})</h3>
          <p class="chart-subtitle">Maior volume da série histórica registrada pela Câmara</p>
        </div>
        <span class="chart-badge">${fmtSigned(pctRef)}% vs. ${refPoint.ano} • ${fmtSigned(pctFirst)}% vs. ${first.ano}</span>
      </div>
      <div class="chart-svg-wrap" id="stage-svg-slot"></div>
      <p class="chart-caption">Gráfico 3 – Proposições aprovadas conclusivamente nas comissões (${first.ano}–${last.ano}).</p>
    `;
    buildLineAreaChart(container.querySelector("#stage-svg-slot"), {
      points,
      axisOptions: { minFloor: 0, tickCount: 4, padTopRatio: 0.24, padBottomRatio: 0.18 },
      color: "#1A6B43",
      callout: { ano: peak.ano, texto: `Recorde: ${fmtInt(peak.valor)} (${fmtSigned(pctRef)}%)` },
      ariaLabel: `Proposições aprovadas conclusivamente nas comissões de ${first.ano} a ${last.ano}`
    });
  }

  function renderTesouraChart(container) {
    const data = window.DECOM_DATA.series.efeitoTesoura;
    const propSeries = data.series.find((s) => s.id === "proposicoes");
    const servSeries = data.series.find((s) => s.id === "servidores");
    const propLast = propSeries && propSeries.pontos.length ? propSeries.pontos[propSeries.pontos.length - 1] : { pct: 0 };
    const servLast = servSeries && servSeries.pontos.length ? servSeries.pontos[servSeries.pontos.length - 1] : { pct: 0 };

    container.innerHTML = `
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Efeito Tesoura: Demanda Legislativa × Força de Trabalho</h3>
          <p class="chart-subtitle">Variação percentual acumulada em relação ao início de cada série</p>
        </div>
        <span class="chart-badge">${fmtSigned(Math.round(propLast.pct))}% produção vs. ${fmtSigned(Math.round(servLast.pct))}% efetivo</span>
      </div>
      <div class="chart-svg-wrap" id="stage-svg-slot"></div>
      <p class="chart-caption">Síntese analítica construída com as séries dos Gráficos 1, 2 e 3: enquanto as entregas e os colegiados cresceram, o quadro efetivo retraiu.</p>
    `;

    const slot = container.querySelector("#stage-svg-slot");
    const W = 640;
    const H = 330;
    const pad = { top: 34, right: 34, bottom: 58, left: 54 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const minX = Math.min(...data.anos);
    const maxX = Math.max(...data.anos);
    const allPcts = data.series.flatMap((s) => s.pontos.map((p) => p.pct));
    const { yMin, yMax, yTicks } = computeNiceAxis(allPcts, {
      includeZero: true,
      tickCount: 5,
      padTopRatio: 0.16,
      padBottomRatio: 0.18
    });

    const xScale = (ano) => (maxX === minX ? pad.left + plotW / 2 : pad.left + ((ano - minX) / (maxX - minX)) * plotW);
    const ySpan = Math.max(yMax - yMin, 1e-6);
    const yScale = (pct) => pad.top + plotH - ((pct - yMin) / ySpan) * plotH;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Gráfico comparativo de variação percentual (Efeito Tesoura)" });
    const zeroY = yScale(0);

    yTicks.forEach((tick) => {
      const y = yScale(tick);
      svg.appendChild(el("line", {
        x1: pad.left,
        y1: y,
        x2: W - pad.right,
        y2: y,
        stroke: tick === 0 ? "rgba(29,29,31,0.28)" : "rgba(29,29,31,0.08)",
        "stroke-dasharray": tick === 0 ? "" : "3 4"
      }));
      svg.appendChild(el("text", {
        x: pad.left - 10,
        y: y + 4,
        "text-anchor": "end",
        fill: "#6E6E73",
        "font-size": "11.5",
        "font-weight": tick === 0 ? "700" : "500"
      }, `${tick > 0 ? "+" : ""}${Math.round(tick)}%`));
    });

    data.anos.forEach((ano) => {
      svg.appendChild(el("text", {
        x: xScale(ano),
        y: pad.top + plotH + 22,
        "text-anchor": "middle",
        fill: "#6E6E73",
        "font-size": "11.5"
      }, String(ano)));
    });

    // Área sutil entre a linha de proposições e a linha zero (e entre zero e servidores)
    data.series.forEach((s) => {
      if (!s.pontos || s.pontos.length === 0) return;
      const coords = s.pontos.map((p) => ({ ...p, x: xScale(p.ano), y: yScale(p.pct) }));
      const d = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
      const areaD = `${d} L ${coords[coords.length - 1].x.toFixed(1)} ${zeroY.toFixed(1)} L ${coords[0].x.toFixed(1)} ${zeroY.toFixed(1)} Z`;

      svg.appendChild(el("path", {
        d: areaD,
        fill: s.corClara,
        "fill-opacity": s.id === "servidores" ? "0.12" : "0.08"
      }));

      const path = el("path", {
        d,
        fill: "none",
        stroke: s.corClara,
        "stroke-width": s.id === "comissoes" ? "2.6" : "3.2",
        "stroke-dasharray": s.id === "comissoes" ? "6 4" : "",
        "stroke-linecap": "round"
      });
      svg.appendChild(path);
      if (s.id !== "comissoes") animateLine(path);

      coords.forEach((c, idx) => {
        const dot = el("circle", {
          cx: c.x,
          cy: c.y,
          r: idx === coords.length - 1 ? 5.5 : 4,
          fill: "#ffffff",
          stroke: s.corClara,
          "stroke-width": "2.4"
        });
        const hit = el("circle", { cx: c.x, cy: c.y, r: 15, fill: "transparent" });
        const sinal = c.pct > 0 ? "+" : "";
        bindPointTooltip(
          hit,
          `${s.label} (${c.ano})`,
          `${sinal}${c.pct.toFixed(1).replace(".", ",")}% (${fmtInt(c.abs)} ${c.unidade})`
        );
        svg.appendChild(dot);
        svg.appendChild(hit);

        if (idx === coords.length - 1) {
          svg.appendChild(el("text", {
            x: c.x - 4,
            y: c.pct < 0 ? c.y + 18 : c.y - 10,
            "text-anchor": "end",
            fill: s.corClara,
            "font-size": "12",
            "font-weight": "700"
          }, `${sinal}${Math.round(c.pct)}%`));
        }
      });
    });

    // Legenda compacta dinâmica com folga horizontal
    const shortLabels = {
      proposicoes: "Proposições",
      comissoes: "Comissões",
      servidores: "Servidores efetivos"
    };
    const legPositions = [54, 244, 420];
    data.series.forEach((s, idx) => {
      const lastPt = s.pontos[s.pontos.length - 1];
      const pctTxt = lastPt ? `${fmtSigned(Math.round(lastPt.pct))}%` : "0%";
      const x = legPositions[idx] || 54 + idx * 185;
      const gy = H - 14;
      svg.appendChild(el("circle", { cx: x, cy: gy - 4, r: 4.5, fill: s.corClara }));
      svg.appendChild(el("text", {
        x: x + 10,
        y: gy,
        fill: "#424245",
        "font-size": "11.5",
        "font-weight": "600"
      }, `${shortLabels[s.id] || s.label} (${pctTxt})`));
    });

    slot.appendChild(svg);
  }

  /* ------------------------------------------------------------------------
     Novo Gráfico 2: Pressão Operacional e Produtividade Derivada
     ------------------------------------------------------------------------ */
  function renderProdutividadeCharts(containerServCom, containerPropServ) {
    if (containerServCom) {
      const raw = window.DECOM_DATA.series.servidoresPorComissao;
      const firstAno = raw[0]?.ano;
      const lastAno = raw[raw.length - 1]?.ano;
      const firstExact = typeof raw[0]?.valorExato === "number" ? raw[0].valorExato : raw[0]?.valor || 1;
      const lastExact = typeof raw[raw.length - 1]?.valorExato === "number"
        ? raw[raw.length - 1].valorExato
        : raw[raw.length - 1]?.valor || 1;
      const pctDrop = firstExact > 0 ? ((lastExact - firstExact) / firstExact) * 100 : 0;

      const pts = raw.map((d) => ({
        ano: d.ano,
        valor: d.valor,
        destaque: d.ano === firstAno || d.ano === 2022 || d.ano === 2023 || d.ano === lastAno,
        nota: `${fmtInt(d.servidores)} efetivos lotados ÷ ${d.comissoes} comissões permanentes`
      }));
      buildLineAreaChart(containerServCom, {
        points: pts,
        axisOptions: { minFloor: 0, tickCount: 6, padTopRatio: 0.16, padBottomRatio: 0.12 },
        color: "#C85A32",
        valueFormatter: (v) => fmtDec(v, 2),
        tickFormatter: (v) => fmtDec(v, 1),
        callout: {
          ano: lastAno,
          texto: `${pctDrop <= 0 ? "-" : "+"}${fmtDec(Math.abs(pctDrop), 1)}% desde ${firstAno}`
        },
        referenceLine: { ano: 2023, texto: "Res. 1/2023: 25 → 30" },
        height: 270,
        ariaLabel: `Servidores efetivos por comissão permanente de ${firstAno} a ${lastAno}`
      });
    }

    if (containerPropServ) {
      const raw = window.DECOM_DATA.series.proposicoesPorServidor;
      const firstAno = raw[0]?.ano;
      const lastAno = raw[raw.length - 1]?.ano;
      const firstExact = typeof raw[0]?.valorExato === "number" ? raw[0].valorExato : raw[0]?.valor || 1;
      const lastExact = typeof raw[raw.length - 1]?.valorExato === "number"
        ? raw[raw.length - 1].valorExato
        : raw[raw.length - 1]?.valor || 1;
      const pctGain = firstExact > 0 ? Math.round(((lastExact - firstExact) / firstExact) * 100) : 0;
      const maxVal = Math.max(...raw.map((d) => d.valor));

      const pts = raw.map((d) => ({
        ano: d.ano,
        valor: d.valor,
        destaque: d.ano === firstAno || d.valor === maxVal || d.ano === lastAno,
        nota: `${fmtInt(d.proposicoes)} proposições ÷ ${fmtInt(d.servidores)} efetivos no DECOM`
      }));
      buildLineAreaChart(containerPropServ, {
        points: pts,
        axisOptions: { minFloor: 0, tickCount: 4, padTopRatio: 0.24, padBottomRatio: 0.2 },
        color: "#1A6B43",
        valueFormatter: (v) => fmtDec(v, 2),
        tickFormatter: (v) => fmtDec(v, 1),
        callout: { ano: lastAno, texto: `${fmtSigned(pctGain)}% desde ${firstAno}` },
        height: 270,
        ariaLabel: `Proposições aprovadas por servidor efetivo de ${firstAno} a ${lastAno}`
      });
    }
  }

  /* ------------------------------------------------------------------------
     Figura 1 Melhorada: Organograma Interativo da Atuação Matricial
     ------------------------------------------------------------------------ */
  function renderOrganograma(container) {
    const W = 760;
    const H = 410;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "Organograma da atuação matricial da Equipe de Apoio às Comissões"
    });

    const defs = el("defs");
    const marker = el("marker", {
      id: "arrow-matrix",
      viewBox: "0 0 10 10",
      refX: "8",
      refY: "5",
      markerWidth: "6",
      markerHeight: "6",
      orient: "auto-start-reverse"
    });
    marker.appendChild(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "#1A6B43" }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    // Linhas hierárquicas sólidas
    const hierGroup = el("g", { class: "org-hier" });
    const hierPaths = [
      "M 360 72 L 360 98",
      "M 102 98 L 605 98",
      "M 102 98 L 102 122",
      "M 284 98 L 284 122",
      "M 448 98 L 448 122",
      "M 605 98 L 605 122",
      "M 102 168 L 102 202",
      "M 284 168 L 284 202",
      "M 605 168 L 605 202"
    ];
    hierPaths.forEach((d) => {
      hierGroup.appendChild(el("path", {
        d,
        fill: "none",
        stroke: "#424245",
        "stroke-width": "1.8"
      }));
    });
    svg.appendChild(hierGroup);

    // Linhas matriciais tracejadas animadas
    const matrixGroup = el("g", { class: "org-matrix" });
    const matrixSupportPaths = [
      "M 556 270 L 556 318 L 102 318 L 102 276",
      "M 284 318 L 284 276"
    ];
    matrixSupportPaths.forEach((d) => {
      const p = el("path", {
        d,
        fill: "none",
        stroke: "#1A6B43",
        "stroke-width": "2.4",
        "stroke-dasharray": "6 5",
        "marker-end": "url(#arrow-matrix)"
      });
      matrixGroup.appendChild(p);
    });

    const projectPath = el("path", {
      d: "M 676 236 L 714 236 L 714 145 L 678 145",
      fill: "none",
      stroke: "#1A6B43",
      "stroke-width": "2.2",
      "stroke-dasharray": "5 4",
      "marker-end": "url(#arrow-matrix)"
    });
    matrixGroup.appendChild(projectPath);
    svg.appendChild(matrixGroup);

    // Nós do organograma com números lidos de window.DECOM_DATA
    const DATA = window.DECOM_DATA;
    const coataEv = DATA.coata?.resumo?.totalEventos || 0;
    const coataProc = DATA.coata?.resumo?.totalProcessos || 0;
    const cotemTotal = DATA.cotem?.total || 0;
    const cotemPluralMap = {
      especial: "comissões especiais",
      externa: "externas",
      gt: "grupos de trabalho",
      cpi: "CPIs"
    };
    const cotemParts = (DATA.cotem?.tipos || []).map(
      (t) => `${fmtInt(t.quantidade)} ${cotemPluralMap[t.id] || t.curto.toLowerCase()}`
    );
    const cotemResumo = cotemParts.length > 1
      ? `${cotemParts.slice(0, -1).join(", ")} e ${cotemParts[cotemParts.length - 1]}`
      : (cotemParts[0] || "");
    const lastCom = DATA.series.comissoes[DATA.series.comissoes.length - 1]?.valor || 30;
    const apoioAtend = DATA.equipeApoioResumo.find((r) => r.id === "solicitacoesAtendidas");
    const apoioHoras = DATA.equipeApoioResumo.find((r) => r.id === "horasAtendimento");

    const nodes = [
      { id: "diretor", x: 225, y: 20, w: 270, h: 52, title: "Diretor do Departamento", fill: "#1A6B43", stroke: "#1A6B43", ink: "#ffffff", desc: "Direção estratégica e integração com a SGM." },
      { id: "coper", x: 34, y: 122, w: 136, h: 46, title: "COPER", fill: "#ffffff", stroke: "#1A6B43", ink: "#1D1D1F", desc: "Coordenação de Comissões Permanentes." },
      { id: "cotem", x: 216, y: 122, w: 136, h: 46, title: "COTEM", fill: "#ffffff", stroke: "#1A6B43", ink: "#1D1D1F", desc: `Coordenação de Comissões Temporárias (${fmtInt(cotemTotal)} colegiados na 57ª Legislatura).` },
      { id: "coata", x: 380, y: 122, w: 136, h: 46, title: "COATA", fill: "#ffffff", stroke: "#1A6B43", ink: "#1D1D1F", desc: `Apoio técnico e administrativo (${fmtInt(coataEv)} eventos apoiados, ${fmtInt(coataProc)} processos despachados).` },
      { id: "assessoria", x: 538, y: 122, w: 134, h: 46, title: "Assessoria", fill: "#ffffff", stroke: "#1A6B43", ink: "#1D1D1F", desc: "Articulação técnica e projetos prioritários." },
      { id: "sec-perm", x: 16, y: 202, w: 172, h: 64, title: "Secretarias das\ncomissões permanentes", fill: "#F5F5F7", stroke: "#1A6B43", ink: "#1D1D1F", desc: `${fmtInt(lastCom)} secretarias permanentes + apoio CMO e Parlasul.` },
      { id: "sec-temp", x: 198, y: 202, w: 172, h: 64, title: "Secretarias das\ncomissões temporárias", fill: "#F5F5F7", stroke: "#1A6B43", ink: "#1D1D1F", desc: cotemResumo ? `${cotemResumo}.` : "Comissões especiais, externas, grupos de trabalho e CPIs." },
      { id: "equipe", x: 530, y: 202, w: 146, h: 68, title: "Equipe de apoio\n5 servidores", fill: "#E8F4EE", stroke: "#1A6B43", ink: "#114B2F", desc: `Atuação matricial sob demanda: ${apoioAtend ? apoioAtend.v2026Texto : "—"} atendimentos e ${apoioHoras ? apoioHoras.v2026Texto : "—"} em 2026.` }
    ];

    const nodeEls = [];
    nodes.forEach((n) => {
      const g = el("g", { style: "cursor:pointer; transition: opacity 0.2s ease;" });
      if (n.id === "sec-perm" || n.id === "sec-temp") {
        g.appendChild(el("rect", { x: n.x + 6, y: n.y + 6, width: n.w, height: n.h, rx: 12, fill: "#ffffff", stroke: n.stroke, "stroke-opacity": "0.35" }));
        g.appendChild(el("rect", { x: n.x + 3, y: n.y + 3, width: n.w, height: n.h, rx: 12, fill: "#ffffff", stroke: n.stroke, "stroke-opacity": "0.55" }));
      }
      g.appendChild(el("rect", {
        x: n.x,
        y: n.y,
        width: n.w,
        height: n.h,
        rx: 12,
        fill: n.fill,
        stroke: n.stroke,
        "stroke-width": n.id === "equipe" ? "2.4" : "1.8"
      }));

      const lines = n.title.split("\n");
      const isStack = n.id === "sec-perm" || n.id === "sec-temp";
      lines.forEach((line, idx) => {
        g.appendChild(el("text", {
          x: n.x + n.w / 2,
          y: n.y + (lines.length === 1 ? n.h / 2 + 5 : n.h / 2 - 4 + idx * 18),
          "text-anchor": "middle",
          fill: n.ink,
          "font-size": isStack ? "12" : (idx === 1 && n.id === "equipe" ? "12" : "13.5"),
          "font-weight": idx === 1 && n.id === "equipe" ? "600" : "700"
        }, line));
      });

      bindPointTooltip(g, n.title.replace("\n", " — "), n.desc);
      g.addEventListener("mouseenter", () => {
        nodeEls.forEach((o) => {
          if (o.id !== n.id && n.id === "equipe" && (o.id === "sec-perm" || o.id === "sec-temp" || o.id === "assessoria")) {
            o.el.style.opacity = "1";
          } else if (o.id !== n.id) {
            o.el.style.opacity = "0.45";
          }
        });
      });
      g.addEventListener("mouseleave", () => {
        nodeEls.forEach((o) => (o.el.style.opacity = "1"));
      });

      nodeEls.push({ id: n.id, el: g });
      svg.appendChild(g);
    });

    // Textos explicativos do organograma
    svg.appendChild(el("text", {
      x: 336,
      y: 306,
      "text-anchor": "middle",
      fill: "#1A6B43",
      "font-size": "13",
      "font-weight": "700"
    }, "Apoio sob demanda às secretarias"));
    svg.appendChild(el("text", {
      x: 336,
      y: 342,
      "text-anchor": "middle",
      fill: "#515154",
      "font-size": "12"
    }, "os servidores atuam onde a demanda está, sem mudar de lotação"));

    svg.appendChild(el("text", {
      x: 734,
      y: 192,
      transform: "rotate(-90 734 192)",
      "text-anchor": "middle",
      fill: "#1A6B43",
      "font-size": "11.5",
      "font-weight": "700"
    }, "Projetos priorizados"));

    // Legenda inferior
    svg.appendChild(el("line", { x1: 140, y1: 382, x2: 184, y2: 382, stroke: "#424245", "stroke-width": "2" }));
    svg.appendChild(el("text", { x: 194, y: 386, fill: "#424245", "font-size": "12.5" }, "Subordinação hierárquica"));
    svg.appendChild(el("line", { x1: 392, y1: 382, x2: 436, y2: 382, stroke: "#1A6B43", "stroke-width": "2.4", "stroke-dasharray": "6 4" }));
    svg.appendChild(el("text", { x: 446, y: 386, fill: "#1A6B43", "font-size": "12.5", "font-weight": "600" }, "Atuação matricial da equipe de apoio"));

    container.innerHTML = "";
    container.appendChild(svg);
  }

  /* ------------------------------------------------------------------------
     Novo Gráfico 3: Comparativo Anual (Proposições | Eventos) + Composição
     ------------------------------------------------------------------------ */
  function renderProducaoComparativa(container, mode = "proposicoes") {
    const raw = mode === "eventos"
      ? window.DECOM_DATA.tabelaEventos
      : window.DECOM_DATA.tabelaProposicoes;

    const allYearDefs = [
      { key: "v2023", label: "2023", color: "#528E70" },
      { key: "v2024", label: "2024", color: "#6E8579" },
      { key: "v2025", label: "2025", color: "#34B374" },
      { key: "v2026", label: "2026", color: "#8EE8BA" }
    ];

    // Exibe todas as linhas que possuam ao menos 1 ano preenchido
    const rows = raw.filter((r) =>
      allYearDefs.some((y) => typeof r[y.key] === "number" && !Number.isNaN(r[y.key]))
    );
    const years = allYearDefs.filter((y) =>
      rows.some((r) => typeof r[y.key] === "number" && !Number.isNaN(r[y.key]))
    );

    const pad = { top: 26, right: 118, bottom: 20, left: 214 };
    const W = 700;
    const plotW = W - pad.left - pad.right;

    // Pré-calcula layout vertical de cada linha conforme quantidade de anos preenchidos
    let cursorY = pad.top + 14;
    const rowLayouts = rows.map((row) => {
      const filledYears = years.filter((y) => typeof row[y.key] === "number" && !Number.isNaN(row[y.key]));
      const barH = filledYears.length >= 4 ? 11 : filledYears.length === 3 ? 13 : 16;
      const barGap = 4;
      const barsH = filledYears.length * barH + Math.max(0, filledYears.length - 1) * barGap;
      const blockH = Math.max(40, barsH + 18);
      const layout = { row, filledYears, barH, barGap, barsH, y: cursorY, blockH };
      cursorY += blockH;
      return layout;
    });

    const H = Math.max(140, cursorY + pad.bottom);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Comparativo anual de produção legislativa e eventos" });

    // Legenda superior
    years.forEach((y, idx) => {
      const lx = pad.left + idx * 88;
      svg.appendChild(el("rect", { x: lx, y: 4, width: 12, height: 12, rx: 3, fill: y.color }));
      svg.appendChild(el("text", { x: lx + 18, y: 14, fill: "#C7D4CD", "font-size": "12", "font-weight": "600" }, y.label));
    });

    rowLayouts.forEach(({ row, filledYears, barH, barGap, barsH, y: rowY }) => {
      const rowMax = Math.max(...filledYears.map((y) => row[y.key] || 0), 1);
      const midY = rowY + barsH / 2 + 4;

      svg.appendChild(el("text", {
        x: pad.left - 14,
        y: midY,
        "text-anchor": "end",
        fill: "#F5F5F7",
        "font-size": "12.5",
        "font-weight": "600"
      }, row.curto));

      filledYears.forEach((y, yIdx) => {
        const val = row[y.key];
        const bw = (val / rowMax) * plotW;
        const by = rowY + yIdx * (barH + barGap);

        svg.appendChild(el("rect", {
          x: pad.left,
          y: by,
          width: plotW,
          height: barH,
          rx: 5,
          fill: "rgba(255,255,255,0.05)"
        }));

        const rect = el("rect", {
          x: pad.left,
          y: by,
          width: Math.max(4, bw),
          height: barH,
          rx: 5,
          fill: y.color
        });
        bindPointTooltip(rect, `${row.curto} (${y.label})`, `${fmtInt(val)} registros`);
        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: pad.left + bw + 8,
          y: by + barH - 2,
          fill: y.key === "v2025" || y.key === "v2026" ? "#7EE3AF" : "#C7D4CD",
          "font-size": "11.5",
          "font-weight": y.key === "v2025" || y.key === "v2026" ? "700" : "500"
        }, fmtInt(val)));
      });

      if (filledYears.length >= 2) {
        const prevY = filledYears[filledYears.length - 2];
        const currY = filledYears[filledYears.length - 1];
        const prevVal = row[prevY.key];
        const currVal = row[currY.key];
        if (prevVal > 0) {
          const pct = Math.round(((currVal - prevVal) / prevVal) * 100);
          const pctText = el("text", {
            x: W - 10,
            y: midY,
            "text-anchor": "end",
            fill: pct >= 0 ? "#7EE3AF" : "#F3A689",
            "font-size": "12",
            "font-weight": "700"
          }, `${fmtSigned(pct)}%`);
          bindPointTooltip(pctText, `${row.curto} (${prevY.label} → ${currY.label})`, `${fmtInt(prevVal)} → ${fmtInt(currVal)} (${fmtSigned(pct)}%)`);
          svg.appendChild(pctText);
        }
      }
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  function renderEventosComposicao(container) {
    const eventos = window.DECOM_DATA.tabelaEventos || [];
    const totalRow = eventos.find((r) => r.id === "reunioesTotais");
    const delibRow = eventos.find((r) => r.id === "reunioesDeliberativas");
    const audRow = eventos.find((r) => r.id === "audienciasOutros");

    const yearCandidates = [
      { ano: 2026, key: "v2026" },
      { ano: 2025, key: "v2025" },
      { ano: 2024, key: "v2024" },
      { ano: 2023, key: "v2023" }
    ];
    const chosen = yearCandidates.find(
      (y) => delibRow && audRow && typeof delibRow[y.key] === "number" && typeof audRow[y.key] === "number"
    ) || { ano: 2025, key: "v2025" };

    const delib = delibRow ? delibRow[chosen.key] || 0 : 0;
    const aud = audRow ? audRow[chosen.key] || 0 : 0;
    const total = totalRow && typeof totalRow[chosen.key] === "number" ? totalRow[chosen.key] : delib + aud;
    const safeTotal = Math.max(total, 1);
    const pDelib = (delib / safeTotal) * 100;
    const pAud = (aud / safeTotal) * 100;

    const svg = el("svg", { viewBox: "0 0 340 130", role: "img", "aria-label": `Composição das ${fmtInt(total)} reuniões em ${chosen.ano}` });
    svg.appendChild(el("rect", { x: 0, y: 12, width: 340, height: 28, rx: 14, fill: "rgba(255,255,255,0.08)" }));
    const w1 = (pDelib / 100) * 340;
    const w2 = 340 - w1;
    const r1 = el("rect", { x: 0, y: 12, width: w1, height: 28, rx: 14, fill: "#34B374" });
    const r2 = el("rect", { x: Math.max(0, w1 - 6), y: 12, width: Math.min(340, w2 + 6), height: 28, rx: 14, fill: "#80D8AD" });
    bindPointTooltip(r1, `Reuniões deliberativas (${chosen.ano})`, `${fmtInt(delib)} reuniões (${pDelib.toFixed(1).replace(".", ",")}%)`);
    bindPointTooltip(r2, `Audiências públicas e outros eventos (${chosen.ano})`, `${fmtInt(aud)} eventos (${pAud.toFixed(1).replace(".", ",")}%)`);
    svg.appendChild(r2);
    svg.appendChild(r1);

    svg.appendChild(el("circle", { cx: 8, cy: 66, r: 5, fill: "#34B374" }));
    svg.appendChild(el("text", { x: 20, y: 70, fill: "#F5F5F7", "font-size": "13", "font-weight": "600" }, `Deliberativas: ${fmtInt(delib)} (${pDelib.toFixed(1).replace(".", ",")}%)`));

    svg.appendChild(el("circle", { cx: 8, cy: 96, r: 5, fill: "#80D8AD" }));
    svg.appendChild(el("text", { x: 20, y: 100, fill: "#C7D4CD", "font-size": "13", "font-weight": "600" }, `Audiências e outros: ${fmtInt(aud)} (${pAud.toFixed(1).replace(".", ",")}%)`));

    container.innerHTML = "";
    container.appendChild(svg);
  }

  /* ------------------------------------------------------------------------
     Novo Gráfico 4: Raio-X da Equipe de Apoio (2025 × 2026)
     ------------------------------------------------------------------------ */
  function renderEquipeApoioCharts(containerGrowth, containerTypes) {
    if (containerGrowth) {
      const items = window.DECOM_DATA.equipeApoioResumo;
      const W = 560;
      const H = 260;
      const pad = { top: 24, right: 126, bottom: 20, left: 162 };
      const plotW = W - pad.left - pad.right;

      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Crescimento da Equipe de Apoio entre 2025 e 2026" });
      items.forEach((item, idx) => {
        const y = pad.top + idx * 58;
        const maxV = Math.max(item.v2025, item.v2026, 1);
        const w25 = (item.v2025 / maxV) * plotW;
        const w26 = (item.v2026 / maxV) * plotW;
        const pct = item.v2025 > 0 ? Math.round(((item.v2026 - item.v2025) / item.v2025) * 100) : 0;
        const pctLabel = item.v2025 > 0 ? ` (${fmtSigned(pct)}%)` : "";

        svg.appendChild(el("text", {
          x: pad.left - 12,
          y: y + 20,
          "text-anchor": "end",
          fill: "#F5F5F7",
          "font-size": "12.5",
          "font-weight": "600"
        }, item.curto));

        const b25 = el("rect", { x: pad.left, y: y + 2, width: w25, height: 13, rx: 4, fill: "#6E8579" });
        const b26 = el("rect", { x: pad.left, y: y + 19, width: w26, height: 15, rx: 4, fill: "#34B374" });
        bindPointTooltip(b25, `${item.curto} (2025)`, item.v2025Texto);
        bindPointTooltip(b26, `${item.curto} (2026)`, `${item.v2026Texto}${pctLabel}`);
        svg.appendChild(b25);
        svg.appendChild(b26);

        svg.appendChild(el("text", { x: pad.left + w25 + 6, y: y + 12, fill: "#C7D4CD", "font-size": "11" }, item.v2025Texto));
        svg.appendChild(el("text", { x: pad.left + w26 + 6, y: y + 31, fill: "#7EE3AF", "font-size": "12", "font-weight": "700" }, `${item.v2026Texto}${pctLabel}`));
      });

      containerGrowth.innerHTML = "";
      containerGrowth.appendChild(svg);
    }

    if (containerTypes) {
      const items = window.DECOM_DATA.equipeApoioTipos;
      const total25 = items.reduce((s, d) => s + d.v2025, 0);
      const total26 = items.reduce((s, d) => s + d.v2026, 0);
      const W = 540;
      const H = 260;
      const pad = { top: 24, right: 56, bottom: 16, left: 210 };
      const plotW = W - pad.left - pad.right;
      const maxV = Math.max(...items.map((d) => Math.max(d.v2025, d.v2026)), 1);

      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Solicitações atendidas por tipo de evento em 2025 e 2026" });
      svg.appendChild(el("rect", { x: pad.left, y: 2, width: 10, height: 10, rx: 2, fill: "#6E8579" }));
      svg.appendChild(el("text", { x: pad.left + 15, y: 11, fill: "#C7D4CD", "font-size": "11.5" }, `2025 (${fmtInt(total25)})`));
      svg.appendChild(el("rect", { x: pad.left + 95, y: 2, width: 10, height: 10, rx: 2, fill: "#34B374" }));
      svg.appendChild(el("text", { x: pad.left + 110, y: 11, fill: "#7EE3AF", "font-size": "11.5", "font-weight": "700" }, `2026 (${fmtInt(total26)})`));

      items.forEach((item, idx) => {
        const y = pad.top + 10 + idx * 38;
        const w25 = (item.v2025 / maxV) * plotW;
        const w26 = (item.v2026 / maxV) * plotW;

        svg.appendChild(el("text", {
          x: pad.left - 10,
          y: y + 17,
          "text-anchor": "end",
          fill: "#F5F5F7",
          "font-size": "12"
        }, item.tipo));

        if (item.v2025 > 0) {
          const b25 = el("rect", { x: pad.left, y: y + 1, width: Math.max(4, w25), height: 10, rx: 3, fill: "#6E8579" });
          bindPointTooltip(b25, `${item.tipo} (2025)`, `${item.v2025} atendimentos`);
          svg.appendChild(b25);
        }
        const b26 = el("rect", { x: pad.left, y: y + 13, width: Math.max(4, w26), height: 12, rx: 3, fill: "#34B374" });
        bindPointTooltip(b26, `${item.tipo} (2026)`, `${item.v2026} atendimentos`);
        svg.appendChild(b26);

        svg.appendChild(el("text", {
          x: pad.left + Math.max(w25, w26) + 8,
          y: y + 20,
          fill: "#7EE3AF",
          "font-size": "11.5",
          "font-weight": "700"
        }, `${item.v2025} → ${item.v2026}`));
      });

      containerTypes.innerHTML = "";
      containerTypes.appendChild(svg);
    }
  }

  /* ------------------------------------------------------------------------
     Novo Gráfico 5: Mapa dos 5 Eixos, Parceiros e Transição Tecnológica
     ------------------------------------------------------------------------ */
  function renderAcoesOverview(containerEixos, containerParceiros, chipsWrap, activePartner, onSelectPartner) {
    const eixos = window.DECOM_DATA.eixos;

    if (containerEixos) {
      const totalDestaques = eixos.reduce((s, e) => s + e.destaques.length, 0);
      const totalDemais = eixos.reduce((s, e) => s + e.demais.length, 0);
      const totalInic = totalDestaques + totalDemais;
      const W = 540;
      const H = 230;
      const pad = { top: 28, right: 48, bottom: 16, left: 190 };
      const plotW = W - pad.left - pad.right;
      const maxTotal = Math.max(...eixos.map((e) => e.destaques.length + e.demais.length), 1);

      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Distribuição das ${totalInic} iniciativas pelos ${eixos.length} eixos estratégicos` });
      svg.appendChild(el("rect", { x: pad.left, y: 4, width: 10, height: 10, rx: 3, fill: "#1A6B43" }));
      svg.appendChild(el("text", { x: pad.left + 15, y: 13, fill: "#1D1D1F", "font-size": "11.5", "font-weight": "600" }, `Estruturantes (${totalDestaques})`));
      svg.appendChild(el("rect", { x: pad.left + 135, y: 4, width: 10, height: 10, rx: 3, fill: "#9AD2B6" }));
      svg.appendChild(el("text", { x: pad.left + 150, y: 13, fill: "#515154", "font-size": "11.5", "font-weight": "600" }, `Demais iniciativas (${totalDemais})`));

      eixos.forEach((eixo, idx) => {
        const y = pad.top + 8 + idx * 38;
        const dLen = eixo.destaques.length;
        const mLen = eixo.demais.length;
        const total = dLen + mLen;
        const wD = (dLen / maxTotal) * plotW;
        const wM = (mLen / maxTotal) * plotW;

        svg.appendChild(el("text", {
          x: pad.left - 10,
          y: y + 17,
          "text-anchor": "end",
          fill: "#1D1D1F",
          "font-size": "12.5",
          "font-weight": "600"
        }, `${eixo.codigo} (${eixo.titulo.split(" ")[0].replace(/,$/, "")})`));

        const rD = el("rect", { x: pad.left, y: y + 3, width: wD, height: 20, rx: 5, fill: "#1A6B43" });
        const rM = el("rect", { x: pad.left + wD + 2, y: y + 3, width: wM, height: 20, rx: 5, fill: "#9AD2B6" });
        bindPointTooltip(rD, eixo.titulo, `${dLen} entregas estruturantes em destaque`);
        bindPointTooltip(rM, eixo.titulo, `${mLen} demais iniciativas implementadas`);
        svg.appendChild(rD);
        svg.appendChild(rM);

        svg.appendChild(el("text", {
          x: pad.left + wD + wM + 10,
          y: y + 18,
          fill: "#1A6B43",
          "font-size": "12.5",
          "font-weight": "700"
        }, String(total)));
      });

      containerEixos.innerHTML = "";
      containerEixos.appendChild(svg);
    }

    // Contagem de menções por unidade parceira
    const counts = {};
    eixos.forEach((eixo) => {
      [...eixo.destaques, ...eixo.demais].forEach((item) => {
        item.unidades.forEach((u) => {
          counts[u] = (counts[u] || 0) + 1;
        });
      });
    });

    const sortedPartners = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    if (containerParceiros) {
      const top = sortedPartners.slice(0, 7);
      const maxP = top[0] ? top[0][1] : 1;
      const W = 520;
      const H = top.length * 29 + 16;
      const pad = { top: 6, right: 40, bottom: 6, left: 168 };
      const plotW = W - pad.left - pad.right;

      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Ranking de unidades parceiras nas iniciativas do DECOM" });
      top.forEach(([unit, count], idx) => {
        const y = pad.top + idx * 29;
        const bw = (count / maxP) * plotW;
        const isActive = activePartner === unit;

        svg.appendChild(el("text", {
          x: pad.left - 10,
          y: y + 16,
          "text-anchor": "end",
          fill: isActive ? "#1A6B43" : "#1D1D1F",
          "font-size": "12",
          "font-weight": isActive ? "700" : "600"
        }, unit));

        const rect = el("rect", {
          x: pad.left,
          y: y + 3,
          width: Math.max(8, bw),
          height: 17,
          rx: 5,
          fill: isActive ? "#C85A32" : "#1A6B43",
          style: "cursor:pointer"
        });
        rect.addEventListener("click", () => onSelectPartner(unit));
        bindPointTooltip(rect, unit, `${count} iniciativas em parceria (clique para filtrar)`);
        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: pad.left + bw + 8,
          y: y + 16,
          fill: "#515154",
          "font-size": "12",
          "font-weight": "700"
        }, String(count)));
      });

      containerParceiros.innerHTML = "";
      containerParceiros.appendChild(svg);
    }

    if (chipsWrap) {
      chipsWrap.innerHTML = "";
      sortedPartners.forEach(([unit, count]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `partner-chip ${activePartner === unit ? "is-active" : ""}`;
        btn.textContent = `${unit} (${count})`;
        btn.addEventListener("click", () => onSelectPartner(unit));
        chipsWrap.appendChild(btn);
      });
    }
  }

  function renderTransicaoTech(container) {
    const items = window.DECOM_DATA.transicoesTech;
    const W = 980;
    const H = 170;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Substituição de sistemas legados pelos novos sistemas no Eixo A" });

    const defs = el("defs");
    const m = el("marker", { id: "arrow-tech", viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto" });
    m.appendChild(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "#1A6B43" }));
    defs.appendChild(m);
    svg.appendChild(defs);

    const colW = 304;
    const gap = 34;

    items.forEach((item, i) => {
      const x = i * (colW + gap);
      svg.appendChild(el("rect", {
        x,
        y: 12,
        width: colW,
        height: 142,
        rx: 18,
        fill: "#F5F5F7",
        stroke: "rgba(29,29,31,0.09)"
      }));

      // Caixa legado
      svg.appendChild(el("rect", { x: x + 18, y: 34, width: 100, height: 42, rx: 10, fill: "#ffffff", stroke: "#C85A32", "stroke-opacity": "0.5" }));
      svg.appendChild(el("text", { x: x + 68, y: 60, "text-anchor": "middle", fill: "#C85A32", "font-size": "13.5", "font-weight": "700" }, item.legado));

      // Seta
      svg.appendChild(el("line", {
        x1: x + 124,
        y1: 55,
        x2: x + 168,
        y2: 55,
        stroke: "#1A6B43",
        "stroke-width": "2.4",
        "marker-end": "url(#arrow-tech)"
      }));

      // Caixa novo sistema
      svg.appendChild(el("rect", { x: x + 176, y: 34, width: 110, height: 42, rx: 10, fill: "#1A6B43" }));
      svg.appendChild(el("text", { x: x + 231, y: 60, "text-anchor": "middle", fill: "#ffffff", "font-size": "13.5", "font-weight": "700" }, item.novo));

      svg.appendChild(el("text", {
        x: x + colW / 2,
        y: 112,
        "text-anchor": "middle",
        fill: "#1D1D1F",
        "font-size": "13",
        "font-weight": "600"
      }, item.papel));

      svg.appendChild(el("text", {
        x: x + colW / 2,
        y: 134,
        "text-anchor": "middle",
        fill: "#6E6E73",
        "font-size": "11.5"
      }, "Em produção contínua"));
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  /* ------------------------------------------------------------------------
     Comissões Temporárias em Destaque (GT Reforma Tributária e CE PNE)
     ------------------------------------------------------------------------ */
  function appendClippedStackedBar(svg, { width, y = 8, height = 26, radius = 13, segments }) {
    const clipId = uid("pill-clip");
    const defs = el("defs");
    const clip = el("clipPath", { id: clipId });
    clip.appendChild(el("rect", { x: 0, y, width, height, rx: radius }));
    defs.appendChild(clip);
    svg.appendChild(defs);

    svg.appendChild(el("rect", { x: 0, y, width, height, rx: radius, fill: "rgba(255,255,255,0.08)" }));
    const group = el("g", { "clip-path": `url(#${clipId})` });
    let cursorX = 0;
    segments.forEach((seg) => {
      const segW = Math.max(0, (seg.pct / 100) * width);
      const rect = el("rect", {
        x: cursorX,
        y,
        width: segW + 0.5,
        height,
        fill: seg.color
      });
      bindPointTooltip(rect, seg.tooltipTitle, seg.tooltipBody);
      group.appendChild(rect);
      cursorX += segW;
    });
    svg.appendChild(group);
  }

  function renderTemporariasCharts(containerGtHoras, containerGtPart, containerPneEmendas, containerPneFrentes) {
    const temp = window.DECOM_DATA.comissoesTemporariasDestaque;
    if (!temp) return;

    if (containerGtHoras && temp.reformaTributaria) {
      const gt = temp.reformaTributaria;
      const totalMin = Math.max(gt.duracaoTotalMin || 1, 1);
      const bars = (gt.atividades || []).map((a) => {
        const qtdStr = `(${fmtInt(a.quantidade)})${a.notaDuracao ? "*" : ""}`;
        return {
          label: `${a.curto || a.categoria} ${qtdStr}`,
          title: a.curto || a.categoria,
          duracaoMin: a.duracaoMin || 0,
          duracaoTexto: a.duracaoTexto,
          cor: a.cor || "#34B374",
          detalhe: [
            `${a.quantidadeLabel}: ${fmtInt(a.quantidade)}`,
            typeof a.participantes === "number" ? `Participantes: ${fmtInt(a.participantes)}` : null,
            `Duração: ${a.duracaoTexto}`
          ].filter(Boolean).join(" • ")
        };
      });

      if (gt.duracaoOutrosMin > 0) {
        bars.push({
          label: "Instalação e coletiva",
          title: "Instalação e coletiva",
          duracaoMin: gt.duracaoOutrosMin,
          duracaoTexto: gt.duracaoOutrosTexto,
          cor: "#4C6A5B",
          detalhe: `Reunião de instalação e coletiva de imprensa • Duração: ${gt.duracaoOutrosTexto}`
        });
      }

      bars.sort((a, b) => b.duracaoMin - a.duracaoMin);

      const W = 600;
      const rowH = 38;
      const pad = { top: 8, right: 126, bottom: 8, left: 186 };
      const H = pad.top + bars.length * rowH + pad.bottom;
      const plotW = W - pad.left - pad.right;
      const maxMin = Math.max(...bars.map((b) => b.duracaoMin), 1);

      const svg = el("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": `Distribuição das ${gt.duracaoTotalTexto} de trabalho do GT da Reforma Tributária por atividade`
      });

      bars.forEach((b, idx) => {
        const y = pad.top + idx * rowH;
        const bw = (b.duracaoMin / maxMin) * plotW;
        const pct = ((b.duracaoMin / totalMin) * 100).toFixed(1).replace(".", ",");

        svg.appendChild(el("text", {
          x: pad.left - 12,
          y: y + 20,
          "text-anchor": "end",
          fill: "#F5F5F7",
          "font-size": "12",
          "font-weight": "600"
        }, b.label));

        svg.appendChild(el("rect", {
          x: pad.left,
          y: y + 6,
          width: plotW,
          height: 18,
          rx: 6,
          fill: "rgba(255,255,255,0.06)"
        }));

        const rect = el("rect", {
          x: pad.left,
          y: y + 6,
          width: Math.max(6, bw),
          height: 18,
          rx: 6,
          fill: b.cor
        });
        bindPointTooltip(rect, b.title, `${b.detalhe} (${pct}% do total)`);
        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: pad.left + bw + 8,
          y: y + 19,
          fill: idx === 0 ? "#7EE3AF" : "#C7D4CD",
          "font-size": "11.5",
          "font-weight": idx < 2 ? "700" : "500"
        }, `${b.duracaoTexto} (${pct}%)`));
      });

      containerGtHoras.innerHTML = "";
      containerGtHoras.appendChild(svg);
    }

    if (containerGtPart && temp.reformaTributaria) {
      const gt = temp.reformaTributaria;
      const partAtividades = (gt.atividades || [])
        .filter((a) => typeof a.participantes === "number" && a.participantes > 0)
        .sort((a, b) => b.participantes - a.participantes);
      const totalPart = Math.max(partAtividades.reduce((s, a) => s + a.participantes, 0), 1);
      const colors = ["#34B374", "#80D8AD", "#6FD49E"];

      const W = 540;
      const H = 104;
      const svg = el("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": `Participação social recebida no GT da Reforma Tributária: ${fmtInt(totalPart)} pessoas`
      });

      const segments = partAtividades.map((a, idx) => {
        const pct = (a.participantes / totalPart) * 100;
        const unitLabel = a.id === "mesas" ? "representantes" : "expositores";
        return {
          pct,
          color: colors[idx % colors.length],
          tooltipTitle: `${a.curto} (${fmtInt(a.quantidade)} encontros)`,
          tooltipBody: `${fmtInt(a.participantes)} ${unitLabel} (${pct.toFixed(1).replace(".", ",")}%)`,
          legendText: `${a.curto}: ${fmtInt(a.participantes)} ${unitLabel} (${pct.toFixed(1).replace(".", ",")}%)`
        };
      });

      appendClippedStackedBar(svg, { width: W, y: 8, height: 26, radius: 13, segments });

      segments.forEach((seg, idx) => {
        const cy = 56 + idx * 28;
        svg.appendChild(el("circle", { cx: 8, cy, r: 5, fill: seg.color }));
        svg.appendChild(el("text", {
          x: 20,
          y: cy + 4,
          fill: idx === 0 ? "#F5F5F7" : "#C7D4CD",
          "font-size": "12.5",
          "font-weight": "600"
        }, seg.legendText));
      });

      containerGtPart.innerHTML = "";
      containerGtPart.appendChild(svg);
    }

    if (containerPneEmendas && temp.pne) {
      const pne = temp.pne;
      const total = Math.max(pne.totalEmendas || 1, 1);
      const pl = pne.emendasPL || 0;
      const sub = pne.emendasSubstitutivo || 0;
      const pPL = (pl / total) * 100;
      const pSub = (sub / total) * 100;

      const W = 540;
      const H = 104;
      const svg = el("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": `Composição das ${fmtInt(total)} emendas parlamentares na Comissão Especial do PNE`
      });

      const segments = [
        {
          pct: pPL,
          color: "#34B374",
          tooltipTitle: "Emendas ao Projeto de Lei (PL 2614/2024)",
          tooltipBody: `${fmtInt(pl)} emendas (${pPL.toFixed(1).replace(".", ",")}%)`,
          legendText: `Apresentadas ao Projeto de Lei: ${fmtInt(pl)} (${pPL.toFixed(1).replace(".", ",")}%)`
        },
        {
          pct: pSub,
          color: "#80D8AD",
          tooltipTitle: "Emendas ao Substitutivo do Relator",
          tooltipBody: `${fmtInt(sub)} emendas (${pSub.toFixed(1).replace(".", ",")}%)`,
          legendText: `Apresentadas ao Substitutivo do Relator: ${fmtInt(sub)} (${pSub.toFixed(1).replace(".", ",")}%)`
        }
      ];

      appendClippedStackedBar(svg, { width: W, y: 8, height: 26, radius: 13, segments });

      segments.forEach((seg, idx) => {
        const cy = 56 + idx * 28;
        svg.appendChild(el("circle", { cx: 8, cy, r: 5, fill: seg.color }));
        svg.appendChild(el("text", {
          x: 20,
          y: cy + 4,
          fill: idx === 0 ? "#F5F5F7" : "#C7D4CD",
          "font-size": "12.5",
          "font-weight": "600"
        }, seg.legendText));
      });

      containerPneEmendas.innerHTML = "";
      containerPneEmendas.appendChild(svg);
    }

    if (containerPneFrentes && temp.pne) {
      const frentes = temp.pne.frentesTrabalho || [];
      const W = 540;
      const rowH = 36;
      const pad = { top: 6, right: 48, bottom: 6, left: 202 };
      const H = pad.top + frentes.length * rowH + pad.bottom;
      const plotW = W - pad.left - pad.right;
      const maxVal = Math.max(...frentes.map((f) => f.quantidade), 1);

      const svg = el("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": "Frentes de debate e articulação técnica da Comissão Especial do PNE"
      });

      frentes.forEach((f, idx) => {
        const y = pad.top + idx * rowH;
        const bw = (f.quantidade / maxVal) * plotW;

        svg.appendChild(el("text", {
          x: pad.left - 12,
          y: y + 19,
          "text-anchor": "end",
          fill: "#F5F5F7",
          "font-size": "12",
          "font-weight": "600"
        }, f.curto || f.label));

        svg.appendChild(el("rect", {
          x: pad.left,
          y: y + 5,
          width: plotW,
          height: 18,
          rx: 6,
          fill: "rgba(255,255,255,0.06)"
        }));

        const rect = el("rect", {
          x: pad.left,
          y: y + 5,
          width: Math.max(6, bw),
          height: 18,
          rx: 6,
          fill: f.cor || "#34B374"
        });
        bindPointTooltip(rect, `${fmtInt(f.quantidade)} eventos`, f.label);
        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: pad.left + bw + 8,
          y: y + 18,
          fill: "#7EE3AF",
          "font-size": "12",
          "font-weight": "700"
        }, fmtInt(f.quantidade)));
      });

      containerPneFrentes.innerHTML = "";
      containerPneFrentes.appendChild(svg);
    }
  }

  /* ------------------------------------------------------------------------
     Panorama da COTEM e Gráficos da COATA (Seção 3)
     ------------------------------------------------------------------------ */
  function renderCotemChart(container) {
    const cotem = window.DECOM_DATA.cotem;
    if (!container || !cotem || !Array.isArray(cotem.tipos)) return;

    const tipos = cotem.tipos;
    const W = 560;
    const rowH = 44;
    const pad = { top: 14, right: 98, bottom: 12, left: 224 };
    const H = pad.top + tipos.length * rowH + pad.bottom;
    const plotW = W - pad.left - pad.right;
    const maxVal = Math.max(...tipos.map((t) => t.quantidade || 0), 1);

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": `Distribuição das ${fmtInt(cotem.total)} comissões temporárias coordenadas pela COTEM na 57ª Legislatura`
    });

    tipos.forEach((item, idx) => {
      const y = pad.top + idx * rowH;
      const bw = ((item.quantidade || 0) / maxVal) * plotW;
      const pctStr = fmtDec(item.pct || 0, 1);

      svg.appendChild(el("text", {
        x: pad.left - 12,
        y: y + 22,
        "text-anchor": "end",
        fill: "#F5F5F7",
        "font-size": "12",
        "font-weight": "600"
      }, item.tipo));

      svg.appendChild(el("rect", {
        x: pad.left,
        y: y + 7,
        width: plotW,
        height: 20,
        rx: 6,
        fill: "rgba(255,255,255,0.06)"
      }));

      const rect = el("rect", {
        x: pad.left,
        y: y + 7,
        width: Math.max(6, bw),
        height: 20,
        rx: 6,
        fill: item.cor || "#34B374"
      });
      bindPointTooltip(rect, item.tipo, `${fmtInt(item.quantidade)} colegiados (${pctStr}% do total de ${fmtInt(cotem.total)})`);
      svg.appendChild(rect);

      svg.appendChild(el("text", {
        x: pad.left + bw + 8,
        y: y + 21,
        fill: idx === 0 ? "#7EE3AF" : "#C7D4CD",
        "font-size": "12",
        "font-weight": idx === 0 ? "700" : "600"
      }, `${fmtInt(item.quantidade)} (${pctStr}%)`));
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  function renderCoataCharts(containerEventos, containerProcessos) {
    const coata = window.DECOM_DATA.coata;
    if (!coata || Array.isArray(coata)) return;

    const years = [
      { ano: 2023, key: "v2023" },
      { ano: 2024, key: "v2024" },
      { ano: 2025, key: "v2025" },
      { ano: 2026, key: "v2026" }
    ];

    // 1. Eventos apoiados em plenários (barras verticais empilhadas 2023-2026)
    if (containerEventos && Array.isArray(coata.eventosPlenarios)) {
      const comRow = coata.eventosPlenarios.find((r) => r.id === "comissoes") || { curto: "Comissões", cor: "#34B374" };
      const outRow = coata.eventosPlenarios.find((r) => r.id === "outrosOrgaos") || { curto: "Outros órgãos", cor: "#80D8AD" };
      const evTotais = coata.eventosTotais || {};
      const resumo = coata.resumo || {};

      const annualTotals = years.map((y) => evTotais[y.key] || 0);
      const maxAnnual = Math.max(...annualTotals, 1);
      const { yMax, yTicks } = computeNiceAxis([0, ...annualTotals], {
        includeZero: true,
        minFloor: 0,
        tickCount: 4,
        padTopRatio: 0.22
      });

      const W = 540;
      const H = 290;
      const pad = { top: 44, right: 24, bottom: 42, left: 56 };
      const plotW = W - pad.left - pad.right;
      const plotH = H - pad.top - pad.bottom;
      const yScale = (v) => pad.top + plotH - (v / Math.max(yMax, 1)) * plotH;

      const svg = el("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": "Eventos apoiados em plenários pela COATA entre 2023 e 2026"
      });

      // Legenda superior
      svg.appendChild(el("rect", { x: pad.left, y: 8, width: 11, height: 11, rx: 3, fill: comRow.cor || "#34B374" }));
      svg.appendChild(el("text", { x: pad.left + 16, y: 18, fill: "#F5F5F7", "font-size": "11.5", "font-weight": "600" },
        `${comRow.curto}: ${fmtInt(resumo.totalEventosComissoes)} (${fmtDec(resumo.pctComissoes || 0, 1)}%)`));
      svg.appendChild(el("rect", { x: pad.left + 215, y: 8, width: 11, height: 11, rx: 3, fill: outRow.cor || "#80D8AD" }));
      svg.appendChild(el("text", { x: pad.left + 231, y: 18, fill: "#C7D4CD", "font-size": "11.5", "font-weight": "600" },
        `${outRow.curto}: ${fmtInt(resumo.totalEventosOutros)} (${fmtDec(resumo.pctOutros || 0, 1)}%)`));

      // Grade horizontal
      yTicks.forEach((tick) => {
        const py = yScale(tick);
        svg.appendChild(el("line", {
          x1: pad.left,
          y1: py,
          x2: W - pad.right,
          y2: py,
          stroke: "rgba(255,255,255,0.08)",
          "stroke-width": "1"
        }));
        svg.appendChild(el("text", {
          x: pad.left - 10,
          y: py + 4,
          "text-anchor": "end",
          fill: "#90A499",
          "font-size": "11"
        }, fmtInt(tick)));
      });

      const slotW = plotW / years.length;
      const barW = Math.min(54, slotW * 0.52);

      years.forEach((y, idx) => {
        const comVal = comRow[y.key] || 0;
        const outVal = outRow[y.key] || 0;
        const totVal = evTotais[y.key] || (comVal + outVal);
        const cx = pad.left + slotW * idx + slotW / 2;
        const bx = cx - barW / 2;

        const yBase = yScale(0);
        const yComTop = yScale(comVal);
        const yTotTop = yScale(totVal);
        const hCom = Math.max(0, yBase - yComTop);
        const hOut = Math.max(0, yComTop - yTotTop);

        const rCom = el("rect", {
          x: bx,
          y: yComTop,
          width: barW,
          height: hCom,
          rx: 4,
          fill: comRow.cor || "#34B374"
        });
        const pctCom = totVal > 0 ? fmtDec((comVal / totVal) * 100, 1) : "0,0";
        bindPointTooltip(rCom, `Comissões (${y.ano})`, `${fmtInt(comVal)} eventos (${pctCom}% de ${fmtInt(totVal)})`);
        svg.appendChild(rCom);

        const rOut = el("rect", {
          x: bx,
          y: yTotTop,
          width: barW,
          height: hOut,
          rx: 4,
          fill: outRow.cor || "#80D8AD"
        });
        const pctOut = totVal > 0 ? fmtDec((outVal / totVal) * 100, 1) : "0,0";
        bindPointTooltip(rOut, `Outros órgãos (${y.ano})`, `${fmtInt(outVal)} eventos (${pctOut}% de ${fmtInt(totVal)})`);
        svg.appendChild(rOut);

        svg.appendChild(el("text", {
          x: cx,
          y: yTotTop - 8,
          "text-anchor": "middle",
          fill: totVal === maxAnnual ? "#7EE3AF" : "#F5F5F7",
          "font-size": "12",
          "font-weight": "700"
        }, fmtInt(totVal)));

        svg.appendChild(el("text", {
          x: cx,
          y: H - 14,
          "text-anchor": "middle",
          fill: "#C7D4CD",
          "font-size": "12",
          "font-weight": "600"
        }, String(y.ano)));
      });

      containerEventos.innerHTML = "";
      containerEventos.appendChild(svg);
    }

    // 2. Processos administrativos despachados (colunas verticais 2023-2026)
    if (containerProcessos && coata.processosTotais) {
      const procTot = coata.processosTotais;
      const resumo = coata.resumo || {};
      const annualVals = years.map((y) => procTot[y.key] || 0);
      const maxProc = Math.max(...annualVals, 1);
      const totalProc = Math.max(procTot.total || 0, 1);
      const media = resumo.mediaAnualProcessos || Math.round(totalProc / 4);

      const { yMax, yTicks } = computeNiceAxis([0, ...annualVals], {
        includeZero: true,
        minFloor: 0,
        tickCount: 4,
        padTopRatio: 0.22
      });

      const W = 540;
      const H = 290;
      const pad = { top: 44, right: 24, bottom: 42, left: 56 };
      const plotW = W - pad.left - pad.right;
      const plotH = H - pad.top - pad.bottom;
      const yScale = (v) => pad.top + plotH - (v / Math.max(yMax, 1)) * plotH;

      const svg = el("svg", {
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": "Processos administrativos despachados pela COATA entre 2023 e 2026"
      });

      // Grade horizontal
      yTicks.forEach((tick) => {
        const py = yScale(tick);
        svg.appendChild(el("line", {
          x1: pad.left,
          y1: py,
          x2: W - pad.right,
          y2: py,
          stroke: "rgba(255,255,255,0.08)",
          "stroke-width": "1"
        }));
        svg.appendChild(el("text", {
          x: pad.left - 10,
          y: py + 4,
          "text-anchor": "end",
          fill: "#90A499",
          "font-size": "11"
        }, fmtInt(tick)));
      });

      // Linha de média anual
      const yMedia = yScale(media);
      svg.appendChild(el("line", {
        x1: pad.left,
        y1: yMedia,
        x2: W - pad.right,
        y2: yMedia,
        stroke: "rgba(126, 227, 175, 0.35)",
        "stroke-width": "1.4",
        "stroke-dasharray": "5 4"
      }));
      svg.appendChild(el("text", {
        x: W - pad.right,
        y: yMedia - 6,
        "text-anchor": "end",
        fill: "#7EE3AF",
        "font-size": "11",
        "font-weight": "600"
      }, `Média anual: ${fmtInt(media)}`));

      const slotW = plotW / years.length;
      const barW = Math.min(54, slotW * 0.52);

      years.forEach((y, idx) => {
        const val = procTot[y.key] || 0;
        const cx = pad.left + slotW * idx + slotW / 2;
        const bx = cx - barW / 2;
        const yBase = yScale(0);
        const yTop = yScale(val);
        const bh = Math.max(0, yBase - yTop);
        const isPeak = val === maxProc;
        const pctStr = fmtDec((val / totalProc) * 100, 1);

        const rect = el("rect", {
          x: bx,
          y: yTop,
          width: barW,
          height: bh,
          rx: 6,
          fill: isPeak ? "#34B374" : "#528E70"
        });
        bindPointTooltip(rect, `Processos despachados (${y.ano})`, `${fmtInt(val)} processos (${pctStr}% de ${fmtInt(totalProc)})`);
        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: cx,
          y: yTop - 8,
          "text-anchor": "middle",
          fill: isPeak ? "#7EE3AF" : "#F5F5F7",
          "font-size": "12",
          "font-weight": "700"
        }, fmtInt(val)));

        svg.appendChild(el("text", {
          x: cx,
          y: H - 14,
          "text-anchor": "middle",
          fill: "#C7D4CD",
          "font-size": "12",
          "font-weight": "600"
        }, String(y.ano)));
      });

      containerProcessos.innerHTML = "";
      containerProcessos.appendChild(svg);
    }
  }

  return {
    renderComissoesChart,
    renderServidoresChart,
    renderProposicoesChart,
    renderTesouraChart,
    renderProdutividadeCharts,
    renderOrganograma,
    renderProducaoComparativa,
    renderEventosComposicao,
    renderEquipeApoioCharts,
    renderTemporariasCharts,
    renderCotemChart,
    renderCoataCharts,
    renderAcoesOverview,
    renderTransicaoTech
  };
})();

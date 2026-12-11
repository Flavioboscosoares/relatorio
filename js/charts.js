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
    tip.textContent = "";
    const strong = document.createElement("strong");
    strong.textContent = title || "";
    const span = document.createElement("span");
    span.textContent = body || "";
    tip.appendChild(strong);
    if (body) tip.appendChild(span);
    tip.classList.add("is-visible");
    positionTooltip(event);
  }

  function positionTooltip(event) {
    const tip = document.getElementById("chart-tooltip");
    if (!tip) return;
    const nav = document.getElementById("top-nav");
    const navBottom = nav ? nav.getBoundingClientRect().bottom : 64;
    const tipRect = tip.getBoundingClientRect();
    const pad = 12;
    const halfW = Math.max(tipRect.width / 2, 60);
    const maxX = Math.max(halfW + pad, window.innerWidth - halfW - pad);
    const x = Math.min(maxX, Math.max(halfW + pad, event.clientX));
    const flipBelow = event.clientY - tipRect.height - 16 < navBottom;
    tip.classList.toggle("is-below", flipBelow);
    const y = flipBelow
      ? Math.min(window.innerHeight - tipRect.height - pad, Math.max(navBottom + 4, event.clientY))
      : Math.min(window.innerHeight - pad, event.clientY);
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }

  function hideTooltip() {
    const tip = document.getElementById("chart-tooltip");
    if (!tip) return;
    tip.classList.remove("is-visible", "is-below");
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideTooltip();
  });
  window.addEventListener("scroll", hideTooltip, { passive: true });

  function bindPointTooltip(target, title, body, options = {}) {
    const { onEnter, onLeave, onActivate, pressed } = options;
    target.style.cursor = "pointer";
    target.setAttribute("tabindex", "0");
    target.setAttribute("role", onActivate ? "button" : "graphics-symbol");
    target.setAttribute("aria-label", body ? `${title}: ${body}` : title);
    target.classList.add("svg-interactive");
    if (typeof pressed === "boolean") {
      target.setAttribute("aria-pressed", String(pressed));
    }

    const handleEnter = (e) => {
      showTooltip(e, title, body);
      if (typeof onEnter === "function") onEnter(e);
    };
    const handleLeave = (e) => {
      hideTooltip();
      if (typeof onLeave === "function") onLeave(e);
    };

    target.addEventListener("mouseenter", handleEnter);
    target.addEventListener("mousemove", positionTooltip);
    target.addEventListener("mouseleave", handleLeave);
    target.addEventListener("focus", () => {
      const r = target.getBoundingClientRect();
      handleEnter({ clientX: r.left + r.width / 2, clientY: r.top });
    });
    target.addEventListener("blur", handleLeave);

    if (typeof onActivate === "function") {
      target.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate(e);
        }
      });
    }
  }

  const svgEnterCallbacks = new WeakMap();
  let svgEntranceObserver = null;

  function getSvgEntranceObserver() {
    if (svgEntranceObserver) return svgEntranceObserver;
    svgEntranceObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const svg = entry.target;
          svg.classList.add("is-svg-entered");
          const cbs = svgEnterCallbacks.get(svg);
          if (Array.isArray(cbs)) {
            cbs.forEach((fn) => fn());
            svgEnterCallbacks.delete(svg);
          }
          obs.unobserve(svg);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -24px 0px" }
    );
    return svgEntranceObserver;
  }

  function observeSvgEntrance(svg, onEnter) {
    if (!svg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      svg.classList.add("is-svg-entered");
      if (typeof onEnter === "function") onEnter();
      return;
    }
    if (typeof onEnter === "function") {
      const existing = svgEnterCallbacks.get(svg) || [];
      existing.push(onEnter);
      svgEnterCallbacks.set(svg, existing);
    }
    getSvgEntranceObserver().observe(svg);
  }

  function markGrowBar(rect, direction, index, skipAnimation = false) {
    if (!rect || skipAnimation) return;
    rect.classList.add("svg-grow-bar", direction === "y" ? "svg-grow-y" : "svg-grow-x");
    rect.style.setProperty("--bar-delay", `${Math.min(index, 10) * 55}ms`);
  }

  function animateLine(path, svg, delayMs = 40) {
    try {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;

      const startDraw = () => {
        requestAnimationFrame(() => {
          path.getBoundingClientRect();
          path.classList.add("svg-draw-line");
          setTimeout(() => {
            path.style.strokeDashoffset = "0";
          }, delayMs);
        });
      };

      path.addEventListener(
        "transitionend",
        () => {
          path.style.strokeDasharray = "";
          path.style.strokeDashoffset = "";
        },
        { once: true }
      );

      if (svg) {
        observeSvgEntrance(svg, startDraw);
      } else {
        startDraw();
      }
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
      color = "#218553",
      dark = false,
      valueFormatter = fmtInt,
      tickFormatter = valueFormatter,
      callout,
      referenceLine = null,
      highlightBand = null,
      curve = "linear",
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
    const pad = { top: callout ? 64 : 42, right: 34, bottom: 44, left: 58 };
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

    // Faixa visual destacando a 57ª Legislatura (2023–2026)
    if (highlightBand && typeof highlightBand.startAno === "number" && typeof highlightBand.endAno === "number" && maxX >= highlightBand.startAno) {
      const bx1 = xScale(Math.max(highlightBand.startAno, minX));
      const bx2 = Math.min(W - pad.right, xScale(Math.min(highlightBand.endAno, maxX)) + 12);
      if (bx2 > bx1) {
        svg.appendChild(el("rect", {
          x: bx1,
          y: pad.top,
          width: bx2 - bx1,
          height: plotH,
          rx: 8,
          fill: "rgba(26, 107, 67, 0.055)"
        }));

        if (!referenceLine || referenceLine.ano !== highlightBand.startAno) {
          svg.appendChild(el("line", {
            x1: bx1,
            y1: pad.top,
            x2: bx1,
            y2: pad.top + plotH,
            stroke: "rgba(26, 107, 67, 0.22)",
            "stroke-width": "1.2",
            "stroke-dasharray": "4 4"
          }));
        }

        if (highlightBand.label) {
          const labelY = highlightBand.labelPos === "bottom-right"
            ? pad.top + plotH - 8
            : pad.top + 14;
          svg.appendChild(el("text", {
            x: bx2 - 8,
            y: labelY,
            "text-anchor": "end",
            fill: "#218553",
            "fill-opacity": "0.75",
            "font-size": "10.5",
            "font-weight": "600"
          }, highlightBand.label));
        }
      }
    }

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

    // Área e linha principal (linear ou degrau normativo)
    const coords = points.map((p) => ({ ...p, x: xScale(p.ano), y: yScale(p.valor) }));
    const lineD = curve === "step"
      ? coords
          .map((c, i) => (i === 0 ? `M ${c.x.toFixed(1)} ${c.y.toFixed(1)}` : `H ${c.x.toFixed(1)} V ${c.y.toFixed(1)}`))
          .join(" ")
      : coords
          .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
          .join(" ");
    const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

    svg.appendChild(el("path", { d: areaD, fill: `url(#${gradId})` }));

    const linePath = el("path", {
      d: lineD,
      fill: "none",
      stroke: color,
      "stroke-width": "3.2",
      "stroke-linecap": "round",
      "stroke-linejoin": curve === "step" ? "miter" : "round"
    });
    svg.appendChild(linePath);

    // Crosshair vertical e anel de foco no ponto ativo
    const crosshair = el("line", {
      x1: 0,
      y1: pad.top,
      x2: 0,
      y2: pad.top + plotH,
      stroke: color,
      "stroke-opacity": "0.35",
      "stroke-width": "1.3",
      "stroke-dasharray": "3 3",
      opacity: "0",
      "pointer-events": "none",
      class: "svg-crosshair"
    });
    svg.appendChild(crosshair);

    const activeRing = el("circle", {
      cx: 0,
      cy: 0,
      r: 11,
      fill: color,
      "fill-opacity": "0.14",
      opacity: "0",
      "pointer-events": "none"
    });
    svg.appendChild(activeRing);

    // Callout opcional de marco histórico
    if (callout) {
      const target = coords.find((c) => c.ano === callout.ano);
      if (target) {
        const pillW = Math.max(156, Math.round(callout.texto.length * 7.4 + 24));
        const bx = Math.min(W - pad.right - pillW, Math.max(pad.left + 8, target.x - pillW / 2));
        const by = Math.max(6, Math.min(pad.top - 36, target.y - 54));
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

      const baseR = c.destaque ? 6.5 : 5;
      const dot = el("circle", {
        cx: c.x,
        cy: c.y,
        r: baseR,
        fill: dark ? "#183B2B" : "#ffffff",
        stroke: color,
        "stroke-width": c.destaque ? "3.2" : "2.5"
      });
      const hit = el("circle", {
        cx: c.x,
        cy: c.y,
        r: 18,
        fill: "transparent"
      });
      bindPointTooltip(hit, `${c.ano} • ${valueFormatter(c.valor)}`, c.nota || "", {
        onEnter: () => {
          crosshair.setAttribute("x1", c.x);
          crosshair.setAttribute("x2", c.x);
          crosshair.setAttribute("opacity", "1");
          activeRing.setAttribute("cx", c.x);
          activeRing.setAttribute("cy", c.y);
          activeRing.setAttribute("opacity", "1");
          dot.setAttribute("r", String(baseR + 1.5));
        },
        onLeave: () => {
          crosshair.setAttribute("opacity", "0");
          activeRing.setAttribute("opacity", "0");
          dot.setAttribute("r", String(baseR));
        }
      });
      svg.appendChild(dot);
      svg.appendChild(hit);
    });

    container.innerHTML = "";
    container.appendChild(svg);
    animateLine(linePath, svg);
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
      curve: "step",
      highlightBand: { startAno: 2023, endAno: 2026, label: "57ª Legislatura", labelPos: "bottom-right" },
      axisOptions: { minFloor: 0, tickCount: 4, padTopRatio: 0.25, padBottomRatio: 0.25 },
      color: "#218553",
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
          <p class="chart-subtitle">Trajetória gradual de redução do efetivo, consideradas as nomeações recentes</p>
        </div>
        <span class="chart-badge is-terracotta">${fmtSigned(diffLeg)} na legislatura (${fmtSigned(pctLeg)}%) • ${fmtSigned(diffAll)} desde ${first.ano} (${fmtSigned(pctAll)}%)</span>
      </div>
      <div class="chart-svg-wrap" id="stage-svg-slot"></div>
      <p class="chart-caption">Gráfico 2 – Evolução do total de servidores efetivos do DECOM (${first.ano}–${last.ano}).</p>
    `;
    buildLineAreaChart(container.querySelector("#stage-svg-slot"), {
      points,
      highlightBand: { startAno: 2023, endAno: 2026, label: "57ª Legislatura", labelPos: "top-right" },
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

    const notaParcial = last.ano === 2026 ? " (dados de 2026 até 9/12)" : "";

    container.innerHTML = `
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Proposições Aprovadas Conclusivamente nas Comissões (${first.ano}–${last.ano})</h3>
          <p class="chart-subtitle">Maior volume da série histórica registrada pela Câmara</p>
        </div>
        <span class="chart-badge">${fmtSigned(pctRef)}% vs. ${refPoint.ano} • ${fmtSigned(pctFirst)}% vs. ${first.ano}</span>
      </div>
      <div class="chart-svg-wrap" id="stage-svg-slot"></div>
      <p class="chart-caption">Gráfico 3 – Proposições aprovadas conclusivamente nas comissões (${first.ano}–${last.ano})${notaParcial}.</p>
    `;
    buildLineAreaChart(container.querySelector("#stage-svg-slot"), {
      points,
      highlightBand: { startAno: 2023, endAno: 2026, label: "57ª Legislatura", labelPos: "bottom-right" },
      axisOptions: { minFloor: 0, tickCount: 4, padTopRatio: 0.24, padBottomRatio: 0.18 },
      color: "#218553",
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
    const pad = { top: 38, right: 34, bottom: 58, left: 54 };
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

    // Faixa destacando a 57ª Legislatura (2023–2026)
    if (maxX >= 2023) {
      const bx1 = xScale(Math.max(2023, minX));
      const bx2 = Math.min(W - pad.right, xScale(Math.min(2026, maxX)) + 10);
      if (bx2 > bx1) {
        svg.appendChild(el("rect", {
          x: bx1,
          y: pad.top,
          width: bx2 - bx1,
          height: plotH,
          rx: 8,
          fill: "rgba(26, 107, 67, 0.055)"
        }));
        svg.appendChild(el("line", {
          x1: bx1,
          y1: pad.top,
          x2: bx1,
          y2: pad.top + plotH,
          stroke: "rgba(26, 107, 67, 0.22)",
          "stroke-width": "1.2",
          "stroke-dasharray": "4 4"
        }));
        svg.appendChild(el("text", {
          x: (bx1 + bx2) / 2,
          y: pad.top - 10,
          "text-anchor": "middle",
          fill: "#218553",
          "fill-opacity": "0.8",
          "font-size": "10.5",
          "font-weight": "600"
        }, "57ª Legislatura"));
      }
    }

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

    const crosshair = el("line", {
      x1: 0,
      y1: pad.top,
      x2: 0,
      y2: pad.top + plotH,
      stroke: "rgba(26, 107, 67, 0.35)",
      "stroke-width": "1.3",
      "stroke-dasharray": "3 3",
      opacity: "0",
      "pointer-events": "none",
      class: "svg-crosshair"
    });
    svg.appendChild(crosshair);

    const animatedPaths = [];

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
      if (s.id !== "comissoes") animatedPaths.push(path);

      coords.forEach((c, idx) => {
        const baseR = idx === coords.length - 1 ? 5.5 : 4;
        const dot = el("circle", {
          cx: c.x,
          cy: c.y,
          r: baseR,
          fill: "#ffffff",
          stroke: s.corClara,
          "stroke-width": "2.4"
        });
        const hit = el("circle", { cx: c.x, cy: c.y, r: 15, fill: "transparent" });
        const sinal = c.pct > 0 ? "+" : "";
        bindPointTooltip(
          hit,
          `${s.label} (${c.ano})`,
          `${sinal}${c.pct.toFixed(1).replace(".", ",")}% (${fmtInt(c.abs)} ${c.unidade})`,
          {
            onEnter: () => {
              crosshair.setAttribute("x1", c.x);
              crosshair.setAttribute("x2", c.x);
              crosshair.setAttribute("opacity", "1");
              dot.setAttribute("r", String(baseR + 1.5));
            },
            onLeave: () => {
              crosshair.setAttribute("opacity", "0");
              dot.setAttribute("r", String(baseR));
            }
          }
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
    animatedPaths.forEach((p) => animateLine(p, svg));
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
        highlightBand: { startAno: 2023, endAno: 2026, label: "57ª Legislatura", labelPos: "top-right" },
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
        highlightBand: { startAno: 2023, endAno: 2026, label: "57ª Legislatura", labelPos: "bottom-right" },
        axisOptions: { minFloor: 0, tickCount: 4, padTopRatio: 0.28, padBottomRatio: 0.2 },
        color: "#218553",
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
    if (!container) return;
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
    marker.appendChild(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "#218553" }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    const edgeSpecs = [
      // Segmentos hierárquicos sólidos sem sobreposição
      { type: "hier", d: "M 360 72 L 360 98", nodes: ["diretor", "coper", "cotem", "coata", "assessoria"] },
      { type: "hier", d: "M 102 98 L 284 98", nodes: ["diretor", "coper"] },
      { type: "hier", d: "M 284 98 L 360 98", nodes: ["diretor", "coper", "cotem"] },
      { type: "hier", d: "M 360 98 L 448 98", nodes: ["diretor", "coata", "assessoria"] },
      { type: "hier", d: "M 448 98 L 605 98", nodes: ["diretor", "assessoria"] },
      { type: "hier", d: "M 102 98 L 102 122", nodes: ["diretor", "coper"] },
      { type: "hier", d: "M 284 98 L 284 122", nodes: ["diretor", "cotem"] },
      { type: "hier", d: "M 448 98 L 448 122", nodes: ["diretor", "coata"] },
      { type: "hier", d: "M 605 98 L 605 122", nodes: ["diretor", "assessoria"] },
      { type: "hier", d: "M 102 168 L 102 202", nodes: ["coper", "sec-perm"] },
      { type: "hier", d: "M 284 168 L 284 202", nodes: ["cotem", "sec-temp"] },
      { type: "hier", d: "M 605 168 L 605 202", nodes: ["assessoria", "equipe"] },
      // Segmentos matriciais tracejados
      { type: "matrix", branch: "apoio", d: "M 556 270 L 556 318 L 284 318", nodes: ["equipe", "sec-perm", "sec-temp"] },
      { type: "matrix", branch: "apoio", d: "M 284 318 L 284 276", nodes: ["equipe", "sec-temp"], markerEnd: "url(#arrow-matrix)" },
      { type: "matrix", branch: "apoio", d: "M 284 318 L 102 318 L 102 276", nodes: ["equipe", "sec-perm"], markerEnd: "url(#arrow-matrix)" },
      { type: "matrix", branch: "projetos", d: "M 676 236 L 714 236 L 714 145 L 678 145", nodes: ["equipe", "assessoria"], markerEnd: "url(#arrow-matrix)" }
    ];

    const hierGroup = el("g", { class: "org-hier" });
    const matrixGroup = el("g", { class: "org-matrix" });
    const edgeEls = [];

    edgeSpecs.forEach((spec) => {
      const isMatrix = spec.type === "matrix";
      const baseWidth = isMatrix ? (spec.branch === "projetos" ? 2.2 : 2.4) : 1.8;
      const attrs = {
        d: spec.d,
        fill: "none",
        stroke: isMatrix ? "#218553" : "#424245",
        "stroke-width": String(baseWidth),
        class: "org-edge"
      };
      if (isMatrix) {
        attrs["stroke-dasharray"] = spec.branch === "projetos" ? "5 4" : "6 5";
      }
      if (spec.markerEnd) {
        attrs["marker-end"] = spec.markerEnd;
      }
      const pathEl = el("path", attrs);
      (isMatrix ? matrixGroup : hierGroup).appendChild(pathEl);
      edgeEls.push({
        el: pathEl,
        type: spec.type,
        nodes: spec.nodes,
        baseWidth
      });
    });

    svg.appendChild(hierGroup);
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
      { id: "diretor", x: 225, y: 20, w: 270, h: 52, title: "Diretor do Departamento", fill: "#218553", stroke: "#218553", ink: "#ffffff", desc: "Direção estratégica e integração com a SGM." },
      { id: "coper", x: 34, y: 122, w: 136, h: 46, title: "COPER", fill: "#ffffff", stroke: "#218553", ink: "#1D1D1F", desc: "Coordenação de Comissões Permanentes." },
      { id: "cotem", x: 216, y: 122, w: 136, h: 46, title: "COTEM", fill: "#ffffff", stroke: "#218553", ink: "#1D1D1F", desc: `Coordenação de Comissões Temporárias (${fmtInt(cotemTotal)} colegiados na 57ª Legislatura).` },
      { id: "coata", x: 380, y: 122, w: 136, h: 46, title: "COATA", fill: "#ffffff", stroke: "#218553", ink: "#1D1D1F", desc: `Apoio técnico e administrativo (${fmtInt(coataEv)} eventos apoiados, ${fmtInt(coataProc)} processos despachados).` },
      { id: "assessoria", x: 538, y: 122, w: 134, h: 46, title: "Assessoria", fill: "#ffffff", stroke: "#218553", ink: "#1D1D1F", desc: "Articulação técnica e projetos prioritários." },
      { id: "sec-perm", x: 16, y: 202, w: 172, h: 64, title: "Secretarias das\ncomissões permanentes", fill: "#F5F5F7", stroke: "#218553", ink: "#1D1D1F", desc: `${fmtInt(lastCom)} secretarias permanentes + apoio CMO e Parlasul.` },
      { id: "sec-temp", x: 198, y: 202, w: 172, h: 64, title: "Secretarias das\ncomissões temporárias", fill: "#F5F5F7", stroke: "#218553", ink: "#1D1D1F", desc: cotemResumo ? `${cotemResumo}.` : "Comissões especiais, externas, grupos de trabalho e CPIs." },
      { id: "equipe", x: 530, y: 202, w: 146, h: 68, title: "Equipe de apoio\n5 servidores", fill: "#E8F4EE", stroke: "#218553", ink: "#114B2F", desc: `Atuação matricial sob demanda: ${apoioAtend ? apoioAtend.v2026Texto : "—"} atendimentos e ${apoioHoras ? apoioHoras.v2026Texto : "—"} em 2026.` }
    ];

    const adjacency = {
      diretor: ["diretor", "coper", "cotem", "coata", "assessoria"],
      coper: ["coper", "diretor", "sec-perm"],
      cotem: ["cotem", "diretor", "sec-temp"],
      coata: ["coata", "diretor"],
      assessoria: ["assessoria", "diretor", "equipe"],
      "sec-perm": ["sec-perm", "coper", "equipe"],
      "sec-temp": ["sec-temp", "cotem", "equipe"],
      equipe: ["equipe", "assessoria", "sec-perm", "sec-temp"]
    };

    // Textos explicativos do organograma (criados antes para referência em applyOrgHighlight)
    const apoioText1 = el("text", {
      x: 336,
      y: 306,
      "text-anchor": "middle",
      fill: "#218553",
      "font-size": "13",
      "font-weight": "700",
      style: "transition: opacity 0.2s ease;"
    }, "Apoio sob demanda às secretarias");
    const apoioText2 = el("text", {
      x: 336,
      y: 342,
      "text-anchor": "middle",
      fill: "#515154",
      "font-size": "12",
      style: "transition: opacity 0.2s ease;"
    }, "os servidores atuam onde a demanda está, sem mudar de lotação");
    const projText = el("text", {
      x: 734,
      y: 192,
      transform: "rotate(-90 734 192)",
      "text-anchor": "middle",
      fill: "#218553",
      "font-size": "11.5",
      "font-weight": "700",
      style: "transition: opacity 0.2s ease;"
    }, "Projetos priorizados");

    const nodeEls = [];
    let hoveredNodeId = null;
    let pinnedNodeId = null;

    function applyOrgHighlight(activeId) {
      if (!activeId) {
        nodeEls.forEach((o) => {
          o.el.style.opacity = "1";
          o.el.classList.remove("is-org-focused");
        });
        edgeEls.forEach((edge) => {
          edge.el.style.opacity = "1";
          edge.el.setAttribute("stroke-width", String(edge.baseWidth));
          edge.el.classList.remove("is-matrix-active");
        });
        apoioText1.style.opacity = "1";
        apoioText2.style.opacity = "1";
        projText.style.opacity = "1";
        return;
      }

      const relatedNodes = adjacency[activeId] || [activeId];
      nodeEls.forEach((o) => {
        const isRelated = relatedNodes.includes(o.id);
        o.el.style.opacity = isRelated ? "1" : "0.34";
        o.el.classList.toggle("is-org-focused", o.id === activeId);
      });

      edgeEls.forEach((edge) => {
        const isConnected = edge.nodes.includes(activeId);
        edge.el.style.opacity = isConnected ? "1" : "0.16";
        edge.el.setAttribute("stroke-width", String(isConnected ? edge.baseWidth + 0.8 : edge.baseWidth));
        edge.el.classList.toggle("is-matrix-active", Boolean(isConnected && edge.type === "matrix"));
      });

      const showApoioText = activeId === "equipe" || activeId === "sec-perm" || activeId === "sec-temp";
      const showProjText = activeId === "equipe" || activeId === "assessoria";
      apoioText1.style.opacity = showApoioText ? "1" : "0.28";
      apoioText2.style.opacity = showApoioText ? "1" : "0.28";
      projText.style.opacity = showProjText ? "1" : "0.28";
    }

    function syncPinnedAria() {
      nodeEls.forEach((o) => {
        o.el.setAttribute("aria-pressed", String(pinnedNodeId === o.id));
      });
    }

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

      const togglePin = () => {
        pinnedNodeId = pinnedNodeId === n.id ? null : n.id;
        syncPinnedAria();
        applyOrgHighlight(pinnedNodeId || hoveredNodeId);
      };

      bindPointTooltip(g, n.title.replace("\n", " — "), n.desc, {
        pressed: false,
        onEnter: () => {
          hoveredNodeId = n.id;
          applyOrgHighlight(n.id);
        },
        onLeave: () => {
          if (hoveredNodeId === n.id) hoveredNodeId = null;
          applyOrgHighlight(pinnedNodeId);
        },
        onActivate: togglePin
      });
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePin();
      });

      nodeEls.push({ id: n.id, el: g });
      svg.appendChild(g);
    });

    svg.addEventListener("click", (e) => {
      if (e.target === svg && pinnedNodeId) {
        pinnedNodeId = null;
        syncPinnedAria();
        applyOrgHighlight(hoveredNodeId);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && pinnedNodeId && container.contains(svg)) {
        pinnedNodeId = null;
        syncPinnedAria();
        applyOrgHighlight(hoveredNodeId);
      }
    });

    svg.appendChild(apoioText1);
    svg.appendChild(apoioText2);
    svg.appendChild(projText);

    // Legenda inferior
    svg.appendChild(el("line", { x1: 140, y1: 382, x2: 184, y2: 382, stroke: "#424245", "stroke-width": "2" }));
    svg.appendChild(el("text", { x: 194, y: 386, fill: "#424245", "font-size": "12.5" }, "Subordinação hierárquica"));
    svg.appendChild(el("line", { x1: 392, y1: 382, x2: 436, y2: 382, stroke: "#218553", "stroke-width": "2.4", "stroke-dasharray": "6 4" }));
    svg.appendChild(el("text", { x: 446, y: 386, fill: "#218553", "font-size": "12.5", "font-weight": "600" }, "Atuação matricial da equipe de apoio"));

    container.innerHTML = "";
    container.appendChild(svg);
    observeSvgEntrance(svg);
  }

  /* ------------------------------------------------------------------------
     Seção 3 — Suíte de Gráficos do Volume Legislativo e Eventos (2023–2026*)
     ------------------------------------------------------------------------ */
  function renderDarkAreaTrendChart(container, config) {
    if (!container) return;
    const {
      points = [],
      viewBoxW = 380,
      viewBoxH = 250,
      mediaAnual = null,
      mediaTexto = "",
      showYoY = false,
      valueFormatter = fmtInt,
      ariaLabel = "Evolução anual"
    } = config;

    if (points.length === 0) {
      container.innerHTML = "";
      return;
    }

    const vals = points.map((p) => p.valor);
    if (typeof mediaAnual === "number") vals.push(mediaAnual);
    const { yMin, yMax, yTicks } = computeNiceAxis(vals, {
      includeZero: true,
      minFloor: 0,
      tickCount: 4,
      padTopRatio: 0.26
    });

    const W = viewBoxW;
    const H = viewBoxH;
    const pad = { top: mediaAnual ? 42 : 34, right: 28, bottom: 36, left: 54 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const xScale = (idx) => {
      if (points.length === 1) return pad.left + plotW / 2;
      return pad.left + 16 + (idx / (points.length - 1)) * (plotW - 32);
    };
    const ySpan = Math.max(yMax - yMin, 1e-6);
    const yScale = (v) => pad.top + plotH - ((v - yMin) / ySpan) * plotH;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": ariaLabel });

    const defs = el("defs");
    const gradId = uid("dark-area");
    const grad = el("linearGradient", { id: gradId, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
    grad.appendChild(el("stop", { offset: "0%", "stop-color": "#45CC88", "stop-opacity": "0.34" }));
    grad.appendChild(el("stop", { offset: "100%", "stop-color": "#45CC88", "stop-opacity": "0.02" }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    yTicks.forEach((tick) => {
      const py = yScale(tick);
      svg.appendChild(el("line", {
        x1: pad.left,
        y1: py,
        x2: W - pad.right,
        y2: py,
        stroke: "rgba(255,255,255,0.08)",
        "stroke-dasharray": "3 4",
        class: "svg-dark-grid"
      }));
      svg.appendChild(el("text", {
        x: pad.left - 8,
        y: py + 4,
        "text-anchor": "end",
        fill: "#90A499",
        "font-size": "10.5",
        class: "svg-dark-muted"
      }, valueFormatter(tick)));
    });

    if (typeof mediaAnual === "number" && mediaAnual > 0) {
      const ym = yScale(mediaAnual);
      const medLine = el("line", {
        x1: pad.left,
        y1: ym,
        x2: W - pad.right,
        y2: ym,
        stroke: "rgba(126, 227, 175, 0.42)",
        "stroke-width": "1.4",
        "stroke-dasharray": "5 4"
      });
      svg.appendChild(medLine);

      // Legenda discreta da média no topo esquerdo para evitar colisão com valores dos pontos
      svg.appendChild(el("line", {
        x1: pad.left,
        y1: 14,
        x2: pad.left + 20,
        y2: 14,
        stroke: "#96F0C2",
        "stroke-width": "1.6",
        "stroke-dasharray": "4 3"
      }));
      svg.appendChild(el("text", {
        x: pad.left + 26,
        y: 18,
        fill: "#96F0C2",
        "font-size": "11",
        "font-weight": "600",
        class: "svg-dark-accent"
      }, mediaTexto || `Média anual: ${valueFormatter(mediaAnual)}`));
    }

    const maxVal = Math.max(...points.map((p) => p.valor));
    const coords = points.map((p, idx) => ({
      ...p,
      x: xScale(idx),
      y: yScale(p.valor),
      isPeak: p.valor === maxVal
    }));

    const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

    svg.appendChild(el("path", { d: areaD, fill: `url(#${gradId})` }));

    const path = el("path", {
      d: lineD,
      fill: "none",
      stroke: "#45CC88",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    });
    svg.appendChild(path);

    const crosshair = el("line", {
      x1: 0,
      y1: pad.top,
      x2: 0,
      y2: pad.top + plotH,
      stroke: "rgba(126, 227, 175, 0.4)",
      "stroke-width": "1.3",
      "stroke-dasharray": "3 3",
      opacity: "0",
      "pointer-events": "none",
      class: "svg-crosshair"
    });
    svg.appendChild(crosshair);

    const activeRing = el("circle", {
      cx: 0,
      cy: 0,
      r: 10,
      fill: "#96F0C2",
      "fill-opacity": "0.16",
      opacity: "0",
      "pointer-events": "none"
    });
    svg.appendChild(activeRing);

    if (showYoY) {
      for (let i = 1; i < coords.length; i += 1) {
        const prev = coords[i - 1];
        const curr = coords[i];
        if (prev.valor > 0) {
          const yoy = ((curr.valor - prev.valor) / prev.valor) * 100;
          const mx = (prev.x + curr.x) / 2;
          const my = (prev.y + curr.y) / 2 + 22;
          const yoyTxt = `${yoy >= 0 ? "+" : ""}${yoy.toFixed(1).replace(".", ",")}%`;
          svg.appendChild(el("text", {
            x: mx,
            y: my,
            "text-anchor": "middle",
            fill: "#96F0C2",
            "font-size": "10.5",
            "font-weight": "700",
            class: "svg-dark-accent"
          }, yoyTxt));
        }
      }
    }

    coords.forEach((c) => {
      svg.appendChild(el("text", {
        x: c.x,
        y: pad.top + plotH + 22,
        "text-anchor": "middle",
        fill: c.isPeak ? "#96F0C2" : "#C7D4CD",
        "font-size": "12",
        "font-weight": c.isPeak ? "700" : "600",
        class: c.isPeak ? "svg-dark-accent" : "svg-dark-muted"
      }, c.label));

      svg.appendChild(el("text", {
        x: c.x,
        y: c.y - 12,
        "text-anchor": "middle",
        fill: c.isPeak ? "#96F0C2" : "#F5F5F7",
        "font-size": c.isPeak ? "13" : "12",
        "font-weight": "700",
        class: `${c.isPeak ? "svg-dark-accent" : "svg-dark-ink"} svg-label-halo`
      }, valueFormatter(c.valor)));

      if (c.isPeak) {
        svg.appendChild(el("circle", {
          cx: c.x,
          cy: c.y,
          r: 10,
          fill: "rgba(52, 179, 116, 0.22)"
        }));
      }

      const baseR = c.isPeak ? 5.5 : 4.5;
      const dot = el("circle", {
        cx: c.x,
        cy: c.y,
        r: baseR,
        fill: "#183B2B",
        stroke: c.isPeak ? "#96F0C2" : "#45CC88",
        "stroke-width": "2.6"
      });
      svg.appendChild(dot);

      const hit = el("circle", { cx: c.x, cy: c.y, r: 18, fill: "transparent" });
      bindPointTooltip(hit, `${c.tooltipTitle || c.label} • ${valueFormatter(c.valor)}`, c.nota || "", {
        onEnter: () => {
          crosshair.setAttribute("x1", c.x);
          crosshair.setAttribute("x2", c.x);
          crosshair.setAttribute("opacity", "1");
          activeRing.setAttribute("cx", c.x);
          activeRing.setAttribute("cy", c.y);
          activeRing.setAttribute("opacity", "1");
          dot.setAttribute("r", String(baseR + 1.5));
        },
        onLeave: () => {
          crosshair.setAttribute("opacity", "0");
          activeRing.setAttribute("opacity", "0");
          dot.setAttribute("r", String(baseR));
        }
      });
      svg.appendChild(hit);
    });

    container.innerHTML = "";
    container.appendChild(svg);
    animateLine(path, svg);
  }

  function renderDarkColumnChart(container, config) {
    if (!container) return;
    const {
      items = [],
      viewBoxW = 380,
      viewBoxH = 250,
      mediaAnual = null,
      mediaTexto = "",
      peakTag = "Pico",
      valueFormatter = fmtInt,
      tickFormatter = fmtInt,
      ariaLabel = "Comparativo anual em colunas"
    } = config;

    if (items.length === 0) {
      container.innerHTML = "";
      return;
    }

    const vals = items.map((i) => i.valor);
    if (typeof mediaAnual === "number") vals.push(mediaAnual);
    const maxVal = Math.max(...items.map((i) => i.valor), 1);

    const { yMax, yTicks } = computeNiceAxis([0, ...vals], {
      includeZero: true,
      minFloor: 0,
      tickCount: 4,
      padTopRatio: 0.28
    });

    const W = viewBoxW;
    const H = viewBoxH;
    const pad = { top: 48, right: 16, bottom: 36, left: 54 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const yScale = (v) => pad.top + plotH - (v / Math.max(yMax, 1)) * plotH;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": ariaLabel });

    const defs = el("defs");
    const peakGradId = uid("col-peak");
    const peakGrad = el("linearGradient", { id: peakGradId, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
    peakGrad.appendChild(el("stop", { offset: "0%", "stop-color": "#55D996" }));
    peakGrad.appendChild(el("stop", { offset: "100%", "stop-color": "#218553" }));
    defs.appendChild(peakGrad);

    const regGradId = uid("col-reg");
    const regGrad = el("linearGradient", { id: regGradId, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
    regGrad.appendChild(el("stop", { offset: "0%", "stop-color": "#5C9B7C" }));
    regGrad.appendChild(el("stop", { offset: "100%", "stop-color": "#2E5A44" }));
    defs.appendChild(regGrad);
    svg.appendChild(defs);

    yTicks.forEach((tick) => {
      const py = yScale(tick);
      svg.appendChild(el("line", {
        x1: pad.left,
        y1: py,
        x2: W - pad.right,
        y2: py,
        stroke: "rgba(255,255,255,0.08)",
        "stroke-dasharray": "3 4",
        class: "svg-dark-grid"
      }));
      svg.appendChild(el("text", {
        x: pad.left - 8,
        y: py + 4,
        "text-anchor": "end",
        fill: "#90A499",
        "font-size": "10.5",
        class: "svg-dark-muted"
      }, tickFormatter(tick)));
    });

    if (typeof mediaAnual === "number" && mediaAnual > 0) {
      const ym = yScale(mediaAnual);
      svg.appendChild(el("line", {
        x1: pad.left,
        y1: ym,
        x2: W - pad.right,
        y2: ym,
        stroke: "rgba(126, 227, 175, 0.45)",
        "stroke-width": "1.5",
        "stroke-dasharray": "5 4"
      }));

      svg.appendChild(el("line", {
        x1: pad.left,
        y1: 14,
        x2: pad.left + 20,
        y2: 14,
        stroke: "#96F0C2",
        "stroke-width": "1.6",
        "stroke-dasharray": "4 3"
      }));
      svg.appendChild(el("text", {
        x: pad.left + 26,
        y: 18,
        fill: "#96F0C2",
        "font-size": "11",
        "font-weight": "600",
        class: "svg-dark-accent"
      }, mediaTexto || `Média anual: ${valueFormatter(mediaAnual)}`));
    }

    const slotW = plotW / items.length;
    const barW = Math.min(54, slotW * 0.56);

    items.forEach((item, idx) => {
      const cx = pad.left + slotW * idx + slotW / 2;
      const bx = cx - barW / 2;
      const yBase = yScale(0);
      const yTop = yScale(item.valor);
      const bh = Math.max(0, yBase - yTop);
      const isPeak = item.valor === maxVal;

      const rect = el("rect", {
        x: bx,
        y: yTop,
        width: barW,
        height: bh,
        rx: 6,
        fill: isPeak ? `url(#${peakGradId})` : `url(#${regGradId})`
      });
      markGrowBar(rect, "y", idx);
      bindPointTooltip(rect, item.tooltipTitle || `${item.label}`, item.nota || valueFormatter(item.valor));
      svg.appendChild(rect);

      if (isPeak && peakTag) {
        svg.appendChild(el("text", {
          x: cx,
          y: yTop - 23,
          "text-anchor": "middle",
          fill: "#96F0C2",
          "font-size": "10",
          "font-weight": "700",
          class: "svg-dark-accent svg-label-halo"
        }, peakTag));
      }

      svg.appendChild(el("text", {
        x: cx,
        y: yTop - 7,
        "text-anchor": "middle",
        fill: isPeak ? "#96F0C2" : "#F5F5F7",
        "font-size": isPeak ? "12.5" : "11.5",
        "font-weight": "700",
        class: `${isPeak ? "svg-dark-accent" : "svg-dark-ink"} svg-label-halo`
      }, valueFormatter(item.valor)));

      svg.appendChild(el("text", {
        x: cx,
        y: H - 14,
        "text-anchor": "middle",
        fill: isPeak ? "#96F0C2" : "#C7D4CD",
        "font-size": "12",
        "font-weight": isPeak ? "700" : "600",
        class: isPeak ? "svg-dark-accent" : "svg-dark-muted"
      }, item.label));
    });

    container.innerHTML = "";
    container.appendChild(svg);
    observeSvgEntrance(svg);
  }

  function renderReunioesEmpilhadasChart(container) {
    if (!container) return;
    const resumo = window.DECOM_DATA.volumeResumo;
    if (!resumo || !Array.isArray(resumo.mixAnual)) return;

    const mix = resumo.mixAnual;
    const reunInfo = resumo.reunioes;
    const maxTotal = Math.max(...mix.map((m) => m.reunioes), 1);

    const { yMax, yTicks } = computeNiceAxis([0, ...mix.map((m) => m.reunioes)], {
      includeZero: true,
      minFloor: 0,
      tickCount: 4,
      padTopRatio: 0.22
    });

    const W = 620;
    const H = 300;
    const pad = { top: 48, right: 20, bottom: 38, left: 52 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const yScale = (v) => pad.top + plotH - (v / Math.max(yMax, 1)) * plotH;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "Reuniões realizadas por ano e tipo (deliberativas e audiências públicas) entre 2023 e 2026"
    });

    // Legenda superior consolidada
    svg.appendChild(el("rect", { x: pad.left, y: 8, width: 11, height: 11, rx: 3, fill: "#45CC88" }));
    svg.appendChild(el("text", {
      x: pad.left + 16,
      y: 18,
      fill: "#F5F5F7",
      "font-size": "11.5",
      "font-weight": "600",
      class: "svg-dark-ink"
    }, `Deliberativas: ${fmtInt(reunInfo.deliberativasTotal)} (${fmtDec(reunInfo.pctDeliberativas, 1)}%)`));

    svg.appendChild(el("rect", { x: pad.left + 224, y: 8, width: 11, height: 11, rx: 3, fill: "#80D8AD" }));
    svg.appendChild(el("text", {
      x: pad.left + 240,
      y: 18,
      fill: "#C7D4CD",
      "font-size": "11.5",
      "font-weight": "600",
      class: "svg-dark-muted"
    }, `Audiências e outros: ${fmtInt(reunInfo.audienciasTotal)} (${fmtDec(reunInfo.pctAudiencias, 1)}%)`));

    yTicks.forEach((tick) => {
      const py = yScale(tick);
      svg.appendChild(el("line", {
        x1: pad.left,
        y1: py,
        x2: W - pad.right,
        y2: py,
        stroke: "rgba(255,255,255,0.08)",
        "stroke-width": "1",
        class: "svg-dark-grid"
      }));
      svg.appendChild(el("text", {
        x: pad.left - 10,
        y: py + 4,
        "text-anchor": "end",
        fill: "#90A499",
        "font-size": "11",
        class: "svg-dark-muted"
      }, fmtInt(tick)));
    });

    const slotW = plotW / mix.length;
    const barW = Math.min(72, slotW * 0.54);

    mix.forEach((m, idx) => {
      const cx = pad.left + slotW * idx + slotW / 2;
      const bx = cx - barW / 2;
      const yBase = yScale(0);
      const yDelibTop = yScale(m.deliberativas);
      const yTotTop = yScale(m.reunioes);
      const hDelib = Math.max(0, yBase - yDelibTop);
      const hAud = Math.max(0, yDelibTop - yTotTop);
      const isPeak = m.reunioes === maxTotal;

      const rDelib = el("rect", {
        x: bx,
        y: yDelibTop,
        width: barW,
        height: hDelib,
        rx: 4,
        fill: "#45CC88"
      });
      markGrowBar(rDelib, "y", idx);
      bindPointTooltip(
        rDelib,
        `Reuniões deliberativas (${m.anoLabel})`,
        `${fmtInt(m.deliberativas)} reuniões (${fmtDec(m.pctDeliberativas, 1)}% de ${fmtInt(m.reunioes)})`
      );
      svg.appendChild(rDelib);

      const rAud = el("rect", {
        x: bx,
        y: yTotTop,
        width: barW,
        height: hAud,
        rx: 4,
        fill: "#80D8AD"
      });
      markGrowBar(rAud, "y", idx);
      bindPointTooltip(
        rAud,
        `Audiências públicas e outros (${m.anoLabel})`,
        `${fmtInt(m.audiencias)} eventos (${fmtDec(m.pctAudiencias, 1)}% de ${fmtInt(m.reunioes)})`
      );
      svg.appendChild(rAud);

      if (hDelib >= 22) {
        svg.appendChild(el("text", {
          x: cx,
          y: yDelibTop + hDelib / 2 + 4,
          "text-anchor": "middle",
          fill: "#062114",
          "font-size": "12",
          "font-weight": "700"
        }, fmtInt(m.deliberativas)));
      }

      if (hAud >= 22) {
        svg.appendChild(el("text", {
          x: cx,
          y: yTotTop + hAud / 2 + 4,
          "text-anchor": "middle",
          fill: "#062114",
          "font-size": "12",
          "font-weight": "700"
        }, fmtInt(m.audiencias)));
      }

      svg.appendChild(el("text", {
        x: cx,
        y: yTotTop - 9,
        "text-anchor": "middle",
        fill: isPeak ? "#96F0C2" : "#F5F5F7",
        "font-size": "13",
        "font-weight": "700",
        class: isPeak ? "svg-dark-accent" : "svg-dark-ink"
      }, fmtInt(m.reunioes)));

      svg.appendChild(el("text", {
        x: cx,
        y: H - 14,
        "text-anchor": "middle",
        fill: isPeak ? "#96F0C2" : "#C7D4CD",
        "font-size": "12",
        "font-weight": isPeak ? "700" : "600",
        class: isPeak ? "svg-dark-accent" : "svg-dark-muted"
      }, m.anoLabel));
    });

    container.innerHTML = "";
    container.appendChild(svg);
    observeSvgEntrance(svg);
  }

  function renderReunioesDonutChart(container, mixStripContainer) {
    const resumo = window.DECOM_DATA.volumeResumo;
    if (!container || !resumo) return;

    const rInfo = resumo.reunioes;
    const W = 320;
    const H = 228;
    const cx = 160;
    const cy = 88;
    const r = 60;
    const circ = 2 * Math.PI * r;
    const dashDelib = (rInfo.pctDeliberativas / 100) * circ;
    const dashAud = (rInfo.pctAudiencias / 100) * circ;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": `Perfil consolidado das ${fmtInt(rInfo.total)} reuniões: ${fmtDec(rInfo.pctDeliberativas, 1)}% deliberativas e ${fmtDec(rInfo.pctAudiencias, 1)}% audiências públicas e outros eventos`
    });

    svg.appendChild(el("circle", {
      cx,
      cy,
      r,
      fill: "none",
      stroke: "rgba(255,255,255,0.08)",
      "stroke-width": "22",
      class: "svg-dark-grid"
    }));

    const arcDelib = el("circle", {
      cx,
      cy,
      r,
      fill: "none",
      stroke: "#45CC88",
      "stroke-width": "22",
      "stroke-dasharray": `${dashDelib.toFixed(2)} ${circ.toFixed(2)}`,
      transform: `rotate(-90 ${cx} ${cy})`
    });
    bindPointTooltip(
      arcDelib,
      "Reuniões deliberativas (2023–2026*)",
      `${fmtInt(rInfo.deliberativasTotal)} reuniões (${fmtDec(rInfo.pctDeliberativas, 1)}% do total)`
    );

    const arcAud = el("circle", {
      cx,
      cy,
      r,
      fill: "none",
      stroke: "#80D8AD",
      "stroke-width": "22",
      "stroke-dasharray": `${dashAud.toFixed(2)} ${circ.toFixed(2)}`,
      "stroke-dashoffset": `${(-dashDelib).toFixed(2)}`,
      transform: `rotate(-90 ${cx} ${cy})`
    });
    bindPointTooltip(
      arcAud,
      "Audiências públicas e outros eventos (2023–2026*)",
      `${fmtInt(rInfo.audienciasTotal)} eventos (${fmtDec(rInfo.pctAudiencias, 1)}% do total)`
    );

    svg.appendChild(arcAud);
    svg.appendChild(arcDelib);

    svg.appendChild(el("text", {
      x: cx,
      y: cy + 4,
      "text-anchor": "middle",
      fill: "#F5F5F7",
      "font-size": "24",
      "font-weight": "700",
      class: "svg-dark-ink"
    }, fmtInt(rInfo.total)));
    svg.appendChild(el("text", {
      x: cx,
      y: cy + 21,
      "text-anchor": "middle",
      fill: "#90A499",
      "font-size": "11",
      "font-weight": "600",
      class: "svg-dark-muted"
    }, "reuniões"));

    // Legenda inferior do donut
    svg.appendChild(el("circle", { cx: 22, cy: 184, r: 5, fill: "#45CC88" }));
    svg.appendChild(el("text", {
      x: 34,
      y: 188,
      fill: "#F5F5F7",
      "font-size": "12.5",
      "font-weight": "600",
      class: "svg-dark-ink"
    }, `Deliberativas: ${fmtInt(rInfo.deliberativasTotal)} (${fmtDec(rInfo.pctDeliberativas, 1)}%)`));

    svg.appendChild(el("circle", { cx: 22, cy: 210, r: 5, fill: "#80D8AD" }));
    svg.appendChild(el("text", {
      x: 34,
      y: 214,
      fill: "#C7D4CD",
      "font-size": "12.5",
      "font-weight": "600",
      class: "svg-dark-muted"
    }, `Audiências e outros: ${fmtInt(rInfo.audienciasTotal)} (${fmtDec(rInfo.pctAudiencias, 1)}%)`));

    container.innerHTML = "";
    container.appendChild(svg);

    if (mixStripContainer && Array.isArray(resumo.mixAnual)) {
      mixStripContainer.innerHTML = `
        <div class="donut-mix-title">Participação deliberativa por ano</div>
        ${resumo.mixAnual
          .map((m) => {
            const isMajority = m.pctDeliberativas >= 50;
            return `
            <div class="donut-mix-row ${isMajority ? "is-highlight" : ""}">
              <span class="donut-mix-year">${m.anoLabel}</span>
              <div class="donut-mix-bar" role="img" aria-label="${m.anoLabel}: ${fmtDec(m.pctDeliberativas, 1)}% deliberativas">
                <span class="donut-mix-fill-delib" style="width:${m.pctDeliberativas}%"></span>
                <span class="donut-mix-fill-aud" style="width:${m.pctAudiencias}%"></span>
              </div>
              <span class="donut-mix-pct">${fmtDec(m.pctDeliberativas, 1)}% delib.</span>
            </div>
          `;
          })
          .join("")}
      `;
    }
  }

  function renderVolumeLegislativoCharts(containers) {
    const DATA = window.DECOM_DATA;
    const resumo = DATA.volumeResumo;
    if (!containers || !resumo || !Array.isArray(resumo.mixAnual)) return;

    const mix = resumo.mixAnual;

    // 1. Pareceres deliberados (Linha + Área com variação YoY)
    renderDarkAreaTrendChart(containers.pareceres, {
      points: mix.map((m) => ({
        ano: m.ano,
        label: m.anoLabel,
        valor: m.pareceres,
        tooltipTitle: `Pareceres deliberados (${m.anoLabel})`,
        nota: `${fmtInt(m.pareceres)} pareceres • média de ${fmtDec(m.pareceresPorDeliberativa, 1)} por reunião deliberativa`
      })),
      viewBoxW: 380,
      viewBoxH: 250,
      showYoY: true,
      ariaLabel: "Evolução anual de pareceres deliberados nas comissões entre 2023 e 2026"
    });

    // 2. Projetos aprovados conclusivamente (Colunas + média anual)
    renderDarkColumnChart(containers.conclusivos, {
      items: mix.map((m) => ({
        ano: m.ano,
        label: m.anoLabel,
        valor: m.conclusivos,
        tooltipTitle: `Projetos conclusivos (${m.anoLabel})`,
        nota: `${fmtInt(m.conclusivos)} projetos aprovados conclusivamente (${fmtDec((m.conclusivos / Math.max(resumo.conclusivos.total, 1)) * 100, 1)}% do quadriênio)`
      })),
      viewBoxW: 380,
      viewBoxH: 250,
      mediaAnual: resumo.conclusivos.mediaAnual,
      mediaTexto: `Média anual: ${fmtInt(resumo.conclusivos.mediaAnual)}`,
      peakTag: "Recorde",
      ariaLabel: "Projetos aprovados conclusivamente por ano entre 2023 e 2026"
    });

    // 3. Requerimentos procedimentais (Colunas + média anual)
    renderDarkColumnChart(containers.requerimentos, {
      items: mix.map((m) => ({
        ano: m.ano,
        label: m.anoLabel,
        valor: m.reqProc,
        tooltipTitle: `Requerimentos procedimentais (${m.anoLabel})`,
        nota: `${fmtInt(m.reqProc)} requerimentos (${fmtDec((m.reqProc / Math.max(resumo.reqProcedimentais.total, 1)) * 100, 1)}% do quadriênio)`
      })),
      viewBoxW: 380,
      viewBoxH: 250,
      mediaAnual: resumo.reqProcedimentais.mediaAnual,
      mediaTexto: `Média anual: ${fmtInt(resumo.reqProcedimentais.mediaAnual)}`,
      peakTag: "Pico",
      ariaLabel: "Requerimentos procedimentais por ano entre 2023 e 2026"
    });

    // 4. Reuniões por ano e tipo (Empilhadas)
    renderReunioesEmpilhadasChart(containers.reunioes);

    // 5. Perfil das reuniões (Donut + faixa anual)
    renderReunioesDonutChart(containers.reunioesPerfil, containers.reunioesMix);

    // 6. Horas totais em reuniões (Colunas + média anual)
    renderDarkColumnChart(containers.horas, {
      items: mix.map((m) => ({
        ano: m.ano,
        label: m.anoLabel,
        valor: m.horas,
        tooltipTitle: `Horas em reuniões (${m.anoLabel})`,
        nota: `${fmtInt(m.horas)} horas em ${fmtInt(m.reunioes)} reuniões (média de ${m.mediaMinReuniaoTexto}/reunião)`
      })),
      viewBoxW: 540,
      viewBoxH: 276,
      mediaAnual: resumo.horas.mediaAnual,
      mediaTexto: `Média anual: ${fmtInt(resumo.horas.mediaAnual)} h`,
      peakTag: "Pico",
      ariaLabel: "Horas totais em reuniões por ano entre 2023 e 2026"
    });

    // 7. Convidados ouvidos em reuniões (Linha + Área + média anual)
    renderDarkAreaTrendChart(containers.convidados, {
      points: mix.map((m) => ({
        ano: m.ano,
        label: m.anoLabel,
        valor: m.convidados,
        tooltipTitle: `Convidados ouvidos (${m.anoLabel})`,
        nota: `${fmtInt(m.convidados)} convidados ouvidos (${fmtDec((m.convidados / Math.max(resumo.convidados.total, 1)) * 100, 1)}% do quadriênio)`
      })),
      viewBoxW: 540,
      viewBoxH: 276,
      mediaAnual: resumo.convidados.mediaAnual,
      mediaTexto: `Média anual: ${fmtInt(resumo.convidados.mediaAnual)}`,
      showYoY: false,
      ariaLabel: "Convidados ouvidos em reuniões por ano entre 2023 e 2026"
    });
  }

  /* ------------------------------------------------------------------------
     Novo Gráfico 4: Raio-X da Equipe de Apoio (2025 × 2026)
     ------------------------------------------------------------------------ */
  function renderEquipeApoioCharts(containerGrowth, containerTypes) {
    if (containerGrowth) {
      const items = window.DECOM_DATA.equipeApoioResumo;
      const W = 560;
      const H = 278;
      const pad = { top: 34, right: 126, bottom: 16, left: 174 };
      const plotW = W - pad.left - pad.right;

      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Crescimento da Equipe de Apoio entre 2025 e 2026" });
      svg.appendChild(el("rect", { x: pad.left, y: 4, width: 10, height: 10, rx: 2, fill: "#6E8579" }));
      svg.appendChild(el("text", { x: pad.left + 15, y: 13, fill: "#C7D4CD", "font-size": "11.5", class: "svg-dark-muted" }, "2025"));
      svg.appendChild(el("rect", { x: pad.left + 68, y: 4, width: 10, height: 10, rx: 2, fill: "#45CC88" }));
      svg.appendChild(el("text", { x: pad.left + 83, y: 13, fill: "#96F0C2", "font-size": "11.5", "font-weight": "700", class: "svg-dark-accent" }, "2026"));

      items.forEach((item, idx) => {
        const y = pad.top + idx * 58;
        const maxV = Math.max(item.v2025, item.v2026, 1);
        const w25 = (item.v2025 / maxV) * plotW;
        const w26 = (item.v2026 / maxV) * plotW;
        const pct = item.v2025 > 0 ? Math.round(((item.v2026 - item.v2025) / item.v2025) * 100) : 0;
        const pctLabel = item.v2025 > 0 ? ` (${fmtSigned(pct)}%)` : "";
        const labelSuffix = item.id === "comissoesSolicitantes" ? "*" : (item.id === "solicitacoesRecebidas" ? "**" : "");

        svg.appendChild(el("text", {
          x: pad.left - 12,
          y: y + 20,
          "text-anchor": "end",
          fill: "#F5F5F7",
          "font-size": "12.5",
          "font-weight": "600",
          class: "svg-dark-ink"
        }, `${item.curto}${labelSuffix}`));

        const b25 = el("rect", { x: pad.left, y: y + 2, width: w25, height: 13, rx: 4, fill: "#6E8579" });
        const b26 = el("rect", { x: pad.left, y: y + 19, width: w26, height: 15, rx: 4, fill: "#45CC88" });
        markGrowBar(b25, "x", idx);
        markGrowBar(b26, "x", idx);
        bindPointTooltip(b25, `${item.curto} (2025)`, `${item.indicador}: ${item.v2025Texto}`);
        bindPointTooltip(b26, `${item.curto} (2026)`, `${item.indicador}: ${item.v2026Texto}${pctLabel}`);
        svg.appendChild(b25);
        svg.appendChild(b26);

        svg.appendChild(el("text", { x: pad.left + w25 + 6, y: y + 12, fill: "#C7D4CD", "font-size": "11", class: "svg-dark-muted" }, item.v2025Texto));
        svg.appendChild(el("text", { x: pad.left + w26 + 6, y: y + 31, fill: "#96F0C2", "font-size": "12", "font-weight": "700", class: "svg-dark-accent" }, `${item.v2026Texto}${pctLabel}`));
      });

      containerGrowth.innerHTML = "";
      containerGrowth.appendChild(svg);
      observeSvgEntrance(svg);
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
      svg.appendChild(el("text", { x: pad.left + 15, y: 11, fill: "#C7D4CD", "font-size": "11.5", class: "svg-dark-muted" }, `2025 (${fmtInt(total25)})`));
      svg.appendChild(el("rect", { x: pad.left + 95, y: 2, width: 10, height: 10, rx: 2, fill: "#45CC88" }));
      svg.appendChild(el("text", { x: pad.left + 110, y: 11, fill: "#96F0C2", "font-size": "11.5", "font-weight": "700", class: "svg-dark-accent" }, `2026 (${fmtInt(total26)})`));

      items.forEach((item, idx) => {
        const y = pad.top + 10 + idx * 38;
        const w25 = (item.v2025 / maxV) * plotW;
        const w26 = (item.v2026 / maxV) * plotW;

        svg.appendChild(el("text", {
          x: pad.left - 10,
          y: y + 17,
          "text-anchor": "end",
          fill: "#F5F5F7",
          "font-size": "12",
          class: "svg-dark-ink"
        }, item.tipo));

        if (item.v2025 > 0) {
          const b25 = el("rect", { x: pad.left, y: y + 1, width: Math.max(4, w25), height: 10, rx: 3, fill: "#6E8579" });
          markGrowBar(b25, "x", idx);
          bindPointTooltip(b25, `${item.tipo} (2025)`, `${item.v2025} atendimentos`);
          svg.appendChild(b25);
        }
        const b26 = el("rect", { x: pad.left, y: y + 13, width: Math.max(4, w26), height: 12, rx: 3, fill: "#45CC88" });
        markGrowBar(b26, "x", idx);
        bindPointTooltip(b26, `${item.tipo} (2026)`, `${item.v2026} atendimentos`);
        svg.appendChild(b26);

        svg.appendChild(el("text", {
          x: pad.left + Math.max(w25, w26) + 8,
          y: y + 20,
          fill: "#96F0C2",
          "font-size": "11.5",
          "font-weight": "700",
          class: "svg-dark-accent"
        }, `${item.v2025} → ${item.v2026}`));
      });

      containerTypes.innerHTML = "";
      containerTypes.appendChild(svg);
      observeSvgEntrance(svg);
    }
  }

  /* ------------------------------------------------------------------------
     Novo Gráfico 5: Mapa dos 5 Eixos, Parceiros e Transição Tecnológica
     ------------------------------------------------------------------------ */
  function renderAcoesOverview(containerEixos, containerParceiros, chipsWrap, activePartner, onSelectPartner, skipAnimation = false) {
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
      svg.appendChild(el("rect", { x: pad.left, y: 4, width: 10, height: 10, rx: 3, fill: "#218553" }));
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

        const rD = el("rect", { x: pad.left, y: y + 3, width: wD, height: 20, rx: 5, fill: "#218553" });
        const rM = el("rect", { x: pad.left + wD + 2, y: y + 3, width: wM, height: 20, rx: 5, fill: "#9AD2B6" });
        markGrowBar(rD, "x", idx, skipAnimation);
        markGrowBar(rM, "x", idx, skipAnimation);
        bindPointTooltip(rD, eixo.titulo, `${dLen} entregas estruturantes em destaque`);
        bindPointTooltip(rM, eixo.titulo, `${mLen} demais iniciativas implementadas`);
        svg.appendChild(rD);
        svg.appendChild(rM);

        svg.appendChild(el("text", {
          x: pad.left + wD + wM + 10,
          y: y + 18,
          fill: "#218553",
          "font-size": "12.5",
          "font-weight": "700"
        }, String(total)));
      });

      containerEixos.innerHTML = "";
      containerEixos.appendChild(svg);
      if (skipAnimation) {
        svg.classList.add("is-svg-entered");
      } else {
        observeSvgEntrance(svg);
      }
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
          fill: isActive ? "#218553" : "#1D1D1F",
          "font-size": "12",
          "font-weight": isActive ? "700" : "600"
        }, unit));

        const rect = el("rect", {
          x: pad.left,
          y: y + 3,
          width: Math.max(8, bw),
          height: 17,
          rx: 5,
          fill: isActive ? "#C85A32" : "#218553",
          style: "cursor:pointer"
        });
        markGrowBar(rect, "x", idx, skipAnimation);
        rect.addEventListener("click", () => onSelectPartner(unit));
        bindPointTooltip(rect, unit, `${count} iniciativas em parceria (clique para filtrar)`, {
          onActivate: () => onSelectPartner(unit),
          pressed: isActive
        });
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
      if (skipAnimation) {
        svg.classList.add("is-svg-entered");
      } else {
        observeSvgEntrance(svg);
      }
    }

    if (chipsWrap) {
      chipsWrap.innerHTML = "";
      sortedPartners.forEach(([unit, count]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `partner-chip ${activePartner === unit ? "is-active" : ""}`;
        btn.setAttribute("aria-pressed", String(activePartner === unit));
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
    m.appendChild(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "#218553" }));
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
        stroke: "#218553",
        "stroke-width": "2.4",
        "marker-end": "url(#arrow-tech)"
      }));

      // Caixa novo sistema
      svg.appendChild(el("rect", { x: x + 176, y: 34, width: 110, height: 42, rx: 10, fill: "#218553" }));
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
          cor: a.cor || "#45CC88",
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
        markGrowBar(rect, "x", idx);
        bindPointTooltip(rect, b.title, `${b.detalhe} (${pct}% do total)`);
        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: pad.left + bw + 8,
          y: y + 19,
          fill: idx === 0 ? "#96F0C2" : "#C7D4CD",
          "font-size": "11.5",
          "font-weight": idx < 2 ? "700" : "500"
        }, `${b.duracaoTexto} (${pct}%)`));
      });

      containerGtHoras.innerHTML = "";
      containerGtHoras.appendChild(svg);
      observeSvgEntrance(svg);
    }

    if (containerGtPart && temp.reformaTributaria) {
      const gt = temp.reformaTributaria;
      const partAtividades = (gt.atividades || [])
        .filter((a) => typeof a.participantes === "number" && a.participantes > 0)
        .sort((a, b) => b.participantes - a.participantes);
      const totalPart = Math.max(partAtividades.reduce((s, a) => s + a.participantes, 0), 1);
      const colors = ["#45CC88", "#80D8AD", "#6FD49E"];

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
          color: "#45CC88",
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
          fill: f.cor || "#45CC88"
        });
        markGrowBar(rect, "x", idx);
        bindPointTooltip(rect, `${fmtInt(f.quantidade)} eventos`, f.label);
        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: pad.left + bw + 8,
          y: y + 18,
          fill: "#96F0C2",
          "font-size": "12",
          "font-weight": "700"
        }, fmtInt(f.quantidade)));
      });

      containerPneFrentes.innerHTML = "";
      containerPneFrentes.appendChild(svg);
      observeSvgEntrance(svg);
    }
  }

  /* ------------------------------------------------------------------------
     Panorama da COTEM e Gráficos da COATA (Seção 3)
     ------------------------------------------------------------------------ */
  function renderCotemChart(container) {
    const cotem = window.DECOM_DATA.cotem;
    if (!container || !cotem || !Array.isArray(cotem.tipos)) return;

    const tipos = cotem.tipos;
    const W = 900;
    const rowH = 44;
    const pad = { top: 12, right: 118, bottom: 10, left: 260 };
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
        x: pad.left - 14,
        y: y + 22,
        "text-anchor": "end",
        fill: "#F5F5F7",
        "font-size": "13",
        "font-weight": "600",
        class: "svg-dark-ink"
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
        fill: item.cor || "#45CC88"
      });
      markGrowBar(rect, "x", idx);
      bindPointTooltip(rect, item.tipo, `${fmtInt(item.quantidade)} colegiados (${pctStr}% do total de ${fmtInt(cotem.total)})`);
      svg.appendChild(rect);

      svg.appendChild(el("text", {
        x: pad.left + bw + 10,
        y: y + 21,
        fill: idx === 0 ? "#96F0C2" : "#C7D4CD",
        "font-size": "12.5",
        "font-weight": idx === 0 ? "700" : "600",
        class: idx === 0 ? "svg-dark-accent" : "svg-dark-muted"
      }, `${fmtInt(item.quantidade)} (${pctStr}%)`));
    });

    container.innerHTML = "";
    container.appendChild(svg);
    observeSvgEntrance(svg);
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
      const comRow = coata.eventosPlenarios.find((r) => r.id === "comissoes") || { curto: "Comissões", cor: "#45CC88" };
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
      svg.appendChild(el("rect", { x: pad.left, y: 8, width: 11, height: 11, rx: 3, fill: comRow.cor || "#45CC88" }));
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
          fill: comRow.cor || "#45CC88"
        });
        markGrowBar(rCom, "y", idx);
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
        markGrowBar(rOut, "y", idx);
        const pctOut = totVal > 0 ? fmtDec((outVal / totVal) * 100, 1) : "0,0";
        bindPointTooltip(rOut, `Outros órgãos (${y.ano})`, `${fmtInt(outVal)} eventos (${pctOut}% de ${fmtInt(totVal)})`);
        svg.appendChild(rOut);

        svg.appendChild(el("text", {
          x: cx,
          y: yTotTop - 8,
          "text-anchor": "middle",
          fill: totVal === maxAnnual ? "#96F0C2" : "#F5F5F7",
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
      observeSvgEntrance(svg);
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
        fill: "#96F0C2",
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
          fill: isPeak ? "#45CC88" : "#528E70"
        });
        markGrowBar(rect, "y", idx);
        bindPointTooltip(rect, `Processos despachados (${y.ano})`, `${fmtInt(val)} processos (${pctStr}% de ${fmtInt(totalProc)})`);
        svg.appendChild(rect);

        svg.appendChild(el("text", {
          x: cx,
          y: yTop - 8,
          "text-anchor": "middle",
          fill: isPeak ? "#96F0C2" : "#F5F5F7",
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
      observeSvgEntrance(svg);
    }
  }

  return {
    renderComissoesChart,
    renderServidoresChart,
    renderProposicoesChart,
    renderTesouraChart,
    renderProdutividadeCharts,
    renderOrganograma,
    renderVolumeLegislativoCharts,
    renderEquipeApoioCharts,
    renderTemporariasCharts,
    renderCotemChart,
    renderCoataCharts,
    renderAcoesOverview,
    renderTransicaoTech
  };
})();

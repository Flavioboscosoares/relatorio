/**
 * Prepara o DOM editorial para renderização paginada em A4 (PDF estático).
 * Executa após app.js montar gráficos, KPIs, eixos e molduras fotográficas.
 */
(function () {
  function waitForAppReady(timeoutMs = 15000) {
    const start = Date.now();
    return new Promise((resolve, reject) => {
      function check() {
        const hasKpis = document.querySelectorAll("#kpi-grid .kpi-card").length >= 4;
        const hasAxes = document.querySelectorAll("#eixos-container .axis-block").length >= 5;
        const hasCoata = document.querySelectorAll("#coata-section .coata-kpi-card").length >= 4;
        const hasImages = document.querySelectorAll(".photo-slot.has-image img").length >= 12;

        if (hasKpis && hasAxes && hasCoata && hasImages && window.DECOM_CHARTS) {
          resolve();
          return;
        }
        if (Date.now() - start > timeoutMs) {
          reject(new Error("Timeout aguardando inicialização de app.js para geração do PDF."));
          return;
        }
        requestAnimationFrame(check);
      }
      check();
    });
  }

  function unwrapScrollytelling() {
    const scrollyGrid = document.querySelector(".scrolly-grid");
    if (!scrollyGrid || !window.DECOM_CHARTS) return;

    const chartMap = {
      comissoes: window.DECOM_CHARTS.renderComissoesChart,
      servidores: window.DECOM_CHARTS.renderServidoresChart,
      proposicoes: window.DECOM_CHARTS.renderProposicoesChart,
      tesoura: window.DECOM_CHARTS.renderTesouraChart
    };

    const list = document.createElement("div");
    list.className = "pdf-scrolly-list";

    const steps = scrollyGrid.querySelectorAll(".scrolly-step");
    steps.forEach((step) => {
      const key = step.getAttribute("data-chart-step");
      const pair = document.createElement("div");
      pair.className = "pdf-scrolly-pair";

      const textCol = document.createElement("div");
      textCol.className = "pdf-scrolly-text";
      textCol.innerHTML = step.innerHTML;

      const chartCard = document.createElement("div");
      chartCard.className = "chart-card pdf-scrolly-chart";
      const svgWrap = document.createElement("div");
      svgWrap.className = "chart-svg-wrap";
      chartCard.appendChild(svgWrap);

      pair.appendChild(textCol);
      pair.appendChild(chartCard);
      list.appendChild(pair);

      const renderer = chartMap[key];
      if (typeof renderer === "function") {
        renderer(svgWrap);
      }
    });

    scrollyGrid.replaceWith(list);
  }

  function cleanWebOnlyCopy() {
    document.querySelectorAll(".chart-subtitle").forEach((el) => {
      const txt = el.textContent.trim();
      if (txt.includes("Passe o cursor ou navegue pelo teclado")) {
        el.textContent = "Estrutura de apoio matricial às secretarias de comissões permanentes, temporárias e projetos institucionais";
      } else if (txt.includes("Clique em qualquer unidade abaixo")) {
        el.textContent = "Participação das unidades parceiras da Câmara dos Deputados nas iniciativas do quadriênio";
      }
    });
  }

  function normalizeColor(val) {
    return String(val || "").trim().toLowerCase().replace(/\s+/g, "");
  }

  function remapDarkSectionSvgs() {
    const textFillMap = {
      "#f5f5f7": "#1d1d1f",
      "#ffffff": "#1d1d1f",
      "#fff": "#1d1d1f",
      "#e8f4ee": "#1d1d1f",
      "#c7d4cd": "#4a4f4c",
      "#90a499": "#515154",
      "#96f0c2": "#18643e",
      "#9ad2b6": "#18643e",
      "#80d8ad": "#18643e",
      "#6fd49e": "#18643e",
      "#55d996": "#18643e",
      "#45cc88": "#18643e",
      "#f39a79": "#b84b24",
      "#ea7a52": "#b84b24"
    };

    const darkBgToLightMap = {
      "#183b2b": "#ffffff",
      "#122d21": "#ffffff",
      "#224f3a": "#f3f6f4",
      "#114b2f": "#f3f6f4",
      "rgba(255,255,255,0.06)": "#f3f6f4",
      "rgba(255,255,255,0.08)": "#e9eeeb",
      "rgba(255,255,255,0.1)": "#e9eeeb"
    };

    const svgs = document.querySelectorAll("#numeros svg, #desafios svg");
    svgs.forEach((svg) => {
      svg.classList.add("is-visible");

      svg.querySelectorAll("text, tspan").forEach((node) => {
        const fill = normalizeColor(node.getAttribute("fill"));
        if (textFillMap[fill]) {
          node.setAttribute("fill", textFillMap[fill]);
        }
        const stroke = normalizeColor(node.getAttribute("stroke"));
        if (stroke === "#183b2b" || stroke === "#224f3a" || stroke === "#122d21") {
          node.setAttribute("stroke", "#ffffff");
        }
      });

      svg.querySelectorAll("line, path, circle, rect, polygon, polyline").forEach((node) => {
        const stroke = normalizeColor(node.getAttribute("stroke"));
        if (stroke.startsWith("rgba(255,255,255")) {
          node.setAttribute("stroke", "rgba(29, 29, 31, 0.14)");
        } else if (stroke === "#183b2b" || stroke === "#224f3a" || stroke === "#122d21") {
          node.setAttribute("stroke", "#ffffff");
        } else if (stroke === "#96f0c2") {
          node.setAttribute("stroke", "#18643e");
        }

        const fill = normalizeColor(node.getAttribute("fill"));
        if (darkBgToLightMap[fill]) {
          node.setAttribute("fill", darkBgToLightMap[fill]);
        }
      });
    });
  }

  function parseHexRgb(color) {
    const c = normalizeColor(color);
    if (!c.startsWith("#")) return null;
    if (c.length === 4) {
      return [
        parseInt(c[1] + c[1], 16),
        parseInt(c[2] + c[2], 16),
        parseInt(c[3] + c[3], 16)
      ];
    }
    if (c.length === 7) {
      return [
        parseInt(c.slice(1, 3), 16),
        parseInt(c.slice(3, 5), 16),
        parseInt(c.slice(5, 7), 16)
      ];
    }
    return null;
  }

  function blendOnWhite(rgb, alpha) {
    const a = Math.max(0, Math.min(1, Number(alpha)));
    const toHex = (ch) => Math.round(ch * a + 255 * (1 - a)).toString(16).padStart(2, "0");
    return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;
  }

  function flattenSvgAlphaGradients() {
    document.querySelectorAll("svg stop").forEach((stop) => {
      const rawOpacity = stop.getAttribute("stop-opacity");
      if (rawOpacity === null) return;
      const alpha = parseFloat(rawOpacity);
      if (Number.isNaN(alpha) || alpha >= 1) {
        stop.removeAttribute("stop-opacity");
        return;
      }
      const rgb = parseHexRgb(stop.getAttribute("stop-color"));
      if (rgb) {
        stop.setAttribute("stop-color", blendOnWhite(rgb, alpha));
      }
      stop.removeAttribute("stop-opacity");
    });

    document.querySelectorAll("svg [fill], svg [stroke]").forEach((node) => {
      ["fill", "stroke"].forEach((attr) => {
        const val = node.getAttribute(attr);
        if (!val) return;
        const m = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)$/i.exec(val.trim());
        if (m) {
          const blended = blendOnWhite([Number(m[1]), Number(m[2]), Number(m[3])], Number(m[4]));
          node.setAttribute(attr, blended);
        }
      });
    });
  }

  function resolveCounters() {
    document.querySelectorAll("[data-count-target]").forEach((node) => {
      const target = Number(node.getAttribute("data-count-target"));
      const suffix = node.getAttribute("data-count-suffix") || "";
      if (!Number.isNaN(target)) {
        node.dataset.counted = "1";
        node.textContent = `${target.toLocaleString("pt-BR")}${suffix}`;
      }
    });
  }

  function forceRevealAll() {
    document.querySelectorAll("[data-reveal], svg").forEach((el) => {
      el.classList.add("is-visible");
    });
    document.querySelectorAll(".svg-draw-line").forEach((el) => {
      el.style.strokeDashoffset = "0";
      el.style.opacity = "1";
    });
    document.querySelectorAll(".svg-grow-bar").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  async function waitForAllImages() {
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
          setTimeout(resolve, 6000);
        });
      })
    );
  }

  async function preparePdf() {
    try {
      await waitForAppReady();
      document.body.classList.add("pdf-mode", "presentation-mode");
      unwrapScrollytelling();
      cleanWebOnlyCopy();
      remapDarkSectionSvgs();
      flattenSvgAlphaGradients();
      resolveCounters();
      forceRevealAll();
      await waitForAllImages();
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      window.__PDF_READY__ = true;
    } catch (err) {
      window.__PDF_ERROR__ = err ? String(err.message || err) : "Erro desconhecido";
      window.__PDF_READY__ = true;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(preparePdf, 50);
    });
  } else {
    setTimeout(preparePdf, 50);
  }
})();

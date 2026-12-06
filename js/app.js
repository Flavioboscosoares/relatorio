/**
 * Orquestração de interatividade, scrollytelling sticky, tabelas dinâmicas,
 * pré-visualização local de fotos e alternância Modo Revisão / Apresentação.
 */
(function () {
  const DATA = window.DECOM_DATA;
  const CHARTS = window.DECOM_CHARTS;

  let activeScrollyStep = "comissoes";
  let activeVolumeMode = "proposicoes";
  let activePartnerFilter = null;

  /* ------------------------------------------------------------------------
     IndexedDB simples para persistir prévias locais de fotos enviadas no navegador
     ------------------------------------------------------------------------ */
  const PhotoStore = (function () {
    const DB_NAME = "decom_relatorio_photos";
    const STORE_NAME = "previews";

    function openDB() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
          resolve(null);
          return;
        }
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }

    async function get(key) {
      try {
        const db = await openDB();
        if (!db) return null;
        return await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        });
      } catch (_) {
        return null;
      }
    }

    async function set(key, value) {
      try {
        const db = await openDB();
        if (!db) return;
        await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, "readwrite");
          tx.objectStore(STORE_NAME).put(value, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch (_) {}
    }

    async function remove(key) {
      try {
        const db = await openDB();
        if (!db) return;
        await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, "readwrite");
          tx.objectStore(STORE_NAME).delete(key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch (_) {}
    }

    return { get, set, remove };
  })();

  /* ------------------------------------------------------------------------
     Molduras de imagem (.photo-slot) com drag-and-drop e clique para testar fotos
     ------------------------------------------------------------------------ */
  async function initPhotoSlots() {
    const slots = document.querySelectorAll("[data-photo-slot]");
    for (const slot of slots) {
      const id = slot.getAttribute("data-photo-slot");
      const meta = DATA.imagens[id];
      if (!meta) continue;

      const savedPreview = meta.src ? null : await PhotoStore.get(id);
      const imageUrl = meta.src || savedPreview || "";
      renderPhotoSlot(slot, id, meta, imageUrl, Boolean(savedPreview && !meta.src));
      attachPhotoSlotEvents(slot, id, meta);
    }
  }

  function renderPhotoSlot(slot, id, meta, imageUrl, isLocalPreview) {
    slot.classList.toggle("has-image", Boolean(imageUrl));
    if (imageUrl) {
      slot.innerHTML = `
        <img class="photo-img" src="${imageUrl}" alt="${meta.titulo}">
        <div class="photo-caption-bar">
          <span>${meta.legenda}</span>
          ${isLocalPreview ? '<button type="button" class="photo-remove-btn">Remover prévia</button>' : ""}
        </div>
      `;
      const removeBtn = slot.querySelector(".photo-remove-btn");
      if (removeBtn) {
        removeBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          await PhotoStore.remove(id);
          renderPhotoSlot(slot, id, meta, "", false);
        });
      }
      return;
    }

    slot.innerHTML = `
      <div class="photo-placeholder">
        <div class="photo-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="3"></rect>
            <circle cx="9" cy="10" r="1.5"></circle>
            <path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18"></path>
          </svg>
        </div>
        <div class="photo-title">${meta.titulo}</div>
        <div class="photo-hint">${meta.sugestao}</div>
        <div class="photo-file-pill">${meta.arquivoEsperado} • clique ou arraste para testar</div>
      </div>
    `;
  }

  function attachPhotoSlotEvents(slot, id, meta) {
    const handleFile = (file) => {
      if (!file || !file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const dataUrl = ev.target.result;
        await PhotoStore.set(id, dataUrl);
        renderPhotoSlot(slot, id, meta, dataUrl, true);
      };
      reader.readAsDataURL(file);
    };

    slot.addEventListener("click", () => {
      if (document.body.classList.contains("presentation-mode")) return;
      if (slot.classList.contains("has-image")) return;
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = () => {
        if (input.files && input.files[0]) handleFile(input.files[0]);
      };
      input.click();
    });

    slot.addEventListener("dragover", (e) => {
      e.preventDefault();
      slot.classList.add("is-dragover");
    });

    slot.addEventListener("dragleave", () => {
      slot.classList.remove("is-dragover");
    });

    slot.addEventListener("drop", (e) => {
      e.preventDefault();
      slot.classList.remove("is-dragover");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Seção 3 — KPIs e Tabelas com recálculo automático de totais
     ------------------------------------------------------------------------ */
  function formatCell(val, suffix = "") {
    if (val === null || val === undefined) {
      return '<span class="cell-pending">—</span>';
    }
    return `${Math.round(val).toLocaleString("pt-BR")}${suffix}`;
  }

  function computeRowTotal(row) {
    const vals = [row.v2023, row.v2024, row.v2025, row.v2026];
    const filled = vals.filter((v) => typeof v === "number");
    if (filled.length === 0) return null;
    if (filled.length < 4) return null; // Mantém Total em aberto até completar os 4 anos
    return filled.reduce((acc, v) => acc + v, 0);
  }

  function renderKPIs() {
    const grid = document.getElementById("kpi-grid");
    if (!grid) return;
    grid.innerHTML = DATA.kpis
      .map(
        (k, idx) => `
      <div class="kpi-card">
        <div class="kpi-value" data-count-target="${k.valor}" data-count-suffix="${k.sufixo}" id="kpi-val-${idx}">0${k.sufixo}</div>
        <div class="kpi-label">${k.rotulo}</div>
        <div class="kpi-hint">${k.destaque}</div>
      </div>
    `
      )
      .join("");
  }

  function animateCounters() {
    const nodes = document.querySelectorAll("[data-count-target]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nodes.forEach((node) => {
      if (node.dataset.counted === "1") return;
      node.dataset.counted = "1";
      const target = Number(node.dataset.countTarget);
      const suffix = node.dataset.countSuffix || "";
      if (reduce) {
        node.textContent = `${target.toLocaleString("pt-BR")}${suffix}`;
        return;
      }
      const duration = 950;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = Math.round(target * eased);
        node.textContent = `${cur.toLocaleString("pt-BR")}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function renderYearMatrixTable(containerId, firstColHeader, rows) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    const body = rows
      .map((r) => {
        const total = computeRowTotal(r);
        return `
        <tr>
          <td>${r.indicador}</td>
          <td>${formatCell(r.v2023)}</td>
          <td>${formatCell(r.v2024)}</td>
          <td>${formatCell(r.v2025, r.v2025Suffix || "")}</td>
          <td>${formatCell(r.v2026)}</td>
          <td>${formatCell(total)}</td>
        </tr>
      `;
      })
      .join("");

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>${firstColHeader}</th>
            <th>2023</th>
            <th>2024</th>
            <th>2025</th>
            <th>2026</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    `;
  }

  function renderApoioTables() {
    const resumoWrap = document.getElementById("table-apoio-resumo-wrap");
    if (resumoWrap) {
      resumoWrap.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Indicador</th>
              <th>2025</th>
              <th>2026</th>
            </tr>
          </thead>
          <tbody>
            ${DATA.equipeApoioResumo
              .map(
                (r) => `
              <tr>
                <td>${r.indicador}</td>
                <td>${r.v2025Texto}</td>
                <td>${r.v2026Texto}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      `;
    }

    const tiposWrap = document.getElementById("table-apoio-tipos-wrap");
    if (tiposWrap) {
      const total25 = DATA.equipeApoioTipos.reduce((s, r) => s + r.v2025, 0);
      const total26 = DATA.equipeApoioTipos.reduce((s, r) => s + r.v2026, 0);
      tiposWrap.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Tipo de atendimento</th>
              <th>2025</th>
              <th>2026</th>
            </tr>
          </thead>
          <tbody>
            ${DATA.equipeApoioTipos
              .map(
                (r) => `
              <tr>
                <td>${r.tipo}</td>
                <td>${r.v2025 === 0 ? "—" : r.v2025}</td>
                <td>${r.v2026}</td>
              </tr>
            `
              )
              .join("")}
            <tr class="is-total-row">
              <td>Total de atendimentos em eventos e treinamentos</td>
              <td>${total25}</td>
              <td>${total26}</td>
            </tr>
          </tbody>
        </table>
      `;
    }
  }

  /* ------------------------------------------------------------------------
     Seção 4 — Renderização dos 5 Eixos Estratégicos e Filtro por Parceiro
     ------------------------------------------------------------------------ */
  function formatPendingBrackets(text) {
    return text.replace(/(\[[^\]]+\])/g, '<span class="pending-note">$1</span>');
  }

  function renderEixos() {
    const container = document.getElementById("eixos-container");
    if (!container) return;

    container.innerHTML = DATA.eixos
      .map((eixo) => {
        const isPair = Array.isArray(eixo.fotoSlotIds);
        const photosHtml = isPair
          ? `<div class="axis-pair-photos">
               ${eixo.fotoSlotIds.map((id) => `<div class="photo-slot" data-photo-slot="${id}" data-ratio="16/9"></div>`).join("")}
             </div>`
          : `<div class="photo-slot" data-photo-slot="${eixo.fotoSlotId}" data-ratio="16/9"></div>`;

        const destaquesHtml = eixo.destaques
          .map(
            (d) => `
          <article class="highlight-card" data-units="${d.unidades.join("|")}">
            <h4>${d.titulo}</h4>
            <p class="initiative-detail"><strong>Ação implementada:</strong> ${formatPendingBrackets(d.acao)}</p>
            <p class="initiative-detail"><strong>Impacto nas comissões:</strong> ${formatPendingBrackets(d.impacto)}</p>
            <div class="unit-tags">
              ${d.unidades.map((u) => `<button type="button" class="unit-tag" data-filter-unit="${u}">${u}</button>`).join("")}
            </div>
          </article>
        `
          )
          .join("");

        const demaisHtml = eixo.demais
          .map(
            (item) => `
          <tr data-units="${item.unidades.join("|")}">
            <td>${item.titulo}</td>
            <td>
              <div><strong>Ação:</strong> ${formatPendingBrackets(item.acao)}</div>
              <div style="margin-top:6px;"><strong>Impacto:</strong> ${formatPendingBrackets(item.impacto)}</div>
            </td>
            <td>
              <div class="unit-tags">
                ${item.unidades.map((u) => `<button type="button" class="unit-tag" data-filter-unit="${u}">${u}</button>`).join("")}
              </div>
            </td>
          </tr>
        `
          )
          .join("");

        return `
        <article class="axis-block" id="${eixo.id}" data-reveal>
          <div class="axis-head ${isPair ? "is-pair" : ""}">
            <div>
              <span class="axis-code">${eixo.codigo}</span>
              <h3 class="axis-title">${eixo.titulo}</h3>
              <p class="axis-summary">${eixo.resumo}</p>
            </div>
            ${isPair ? "" : photosHtml}
          </div>
          ${isPair ? photosHtml : ""}

          <h4 class="axis-sublabel" style="${isPair ? "margin-top:26px;" : ""}">Entregas estruturantes em destaque</h4>
          <div class="highlights-grid">${destaquesHtml}</div>

          <h4 class="axis-sublabel">Demais iniciativas implementadas no ${eixo.codigo}</h4>
          <div class="demais-wrap">
            <table class="demais-table">
              <thead>
                <tr>
                  <th>Iniciativa</th>
                  <th>Ação implementada e impacto nas comissões</th>
                  <th>Unidades</th>
                </tr>
              </thead>
              <tbody>${demaisHtml}</tbody>
            </table>
          </div>
        </article>
      `;
      })
      .join("");

    container.querySelectorAll("[data-filter-unit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setPartnerFilter(btn.getAttribute("data-filter-unit"));
      });
    });
  }

  function setPartnerFilter(unit) {
    activePartnerFilter = activePartnerFilter === unit ? null : unit;
    applyPartnerFilter();
    CHARTS.renderAcoesOverview(
      document.getElementById("chart-eixos-resumo"),
      document.getElementById("chart-parceiros"),
      document.getElementById("partner-chips"),
      activePartnerFilter,
      setPartnerFilter
    );
  }

  function applyPartnerFilter() {
    const statusBar = document.getElementById("filter-status");
    const statusText = document.getElementById("filter-status-text");
    const targets = document.querySelectorAll("#eixos-container [data-units]");
    let visibleCount = 0;

    targets.forEach((node) => {
      const units = (node.getAttribute("data-units") || "").split("|");
      const match = !activePartnerFilter || units.includes(activePartnerFilter);
      node.classList.toggle("is-filtered-out", !match);
      if (match) visibleCount += 1;
    });

    document.querySelectorAll(".axis-block").forEach((block) => {
      const hasAny = block.querySelectorAll("[data-units]:not(.is-filtered-out)").length > 0;
      block.classList.toggle("is-filtered-out", Boolean(activePartnerFilter && !hasAny));
    });

    if (statusBar && statusText) {
      statusBar.hidden = !activePartnerFilter;
      if (activePartnerFilter) {
        statusText.textContent = `Filtro: ${activePartnerFilter} (${visibleCount} entregas)`;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Scrollytelling Sticky (Seção 2) + Reveals + Scroll Progress
     ------------------------------------------------------------------------ */
  function setActiveScrollyStage(stepKey) {
    if (activeScrollyStep === stepKey && document.getElementById("scrolly-chart-stage")?.childElementCount > 0) {
      return;
    }
    activeScrollyStep = stepKey;

    document.querySelectorAll(".scrolly-step").forEach((step) => {
      step.classList.toggle("is-active", step.dataset.chartStep === stepKey);
    });
    document.querySelectorAll("[data-stage-tab]").forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.stageTab === stepKey);
    });

    const stage = document.getElementById("scrolly-chart-stage");
    if (!stage) return;
    if (stepKey === "comissoes") CHARTS.renderComissoesChart(stage);
    else if (stepKey === "servidores") CHARTS.renderServidoresChart(stage);
    else if (stepKey === "proposicoes") CHARTS.renderProposicoesChart(stage);
    else if (stepKey === "tesoura") CHARTS.renderTesouraChart(stage);
  }

  function initScrollytelling() {
    document.querySelectorAll("[data-stage-tab]").forEach((btn) => {
      btn.addEventListener("click", () => setActiveScrollyStage(btn.dataset.stageTab));
    });

    document.querySelectorAll(".scrolly-step").forEach((card) => {
      card.addEventListener("click", () => setActiveScrollyStage(card.dataset.chartStep));
    });

    setActiveScrollyStage("comissoes");

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveScrollyStage(entry.target.dataset.chartStep);
            }
          });
        },
        { rootMargin: "-32% 0px -46% 0px", threshold: 0.05 }
      );
      document.querySelectorAll(".scrolly-step").forEach((el) => observer.observe(el));
    }
  }

  function initObservers() {
    const revealEls = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      animateCounters();
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          if (entry.target.id === "kpi-grid") animateCounters();
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    // Destaque da seção ativa na navbar e troca de tema claro/escuro da barra
    const navLinks = document.querySelectorAll(".nav-link");
    const topNav = document.getElementById("top-nav");
    const themedSections = document.querySelectorAll("section[data-theme]");

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          const theme = entry.target.dataset.theme;
          if (topNav) {
            topNav.classList.toggle("is-light-nav", theme === "light");
          }
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    themedSections.forEach((s) => navObserver.observe(s));
  }

  function initScrollProgress() {
    const bar = document.getElementById("reading-progress");
    const heroBgImg = document.getElementById("hero-bg-img");
    const interludeImg = document.getElementById("interlude-anexo-img");
    const interludeSection = document.getElementById("interludio-anexo2");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ticking = false;

    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (bar) bar.style.width = `${(ratio * 100).toFixed(2)}%`;

      if (heroBgImg && !reduce && window.innerWidth > 1040 && window.scrollY < 800) {
        const shift = Math.min(24, window.scrollY * 0.04);
        heroBgImg.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.03)`;
      }

      if (interludeImg && interludeSection && !reduce) {
        const rect = interludeSection.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        if (rect.bottom >= 0 && rect.top <= vh) {
          const progress = (vh - rect.top) / (vh + rect.height);
          const offset = (progress - 0.5) * 56;
          interludeImg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      }
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ------------------------------------------------------------------------
     Inicialização geral
     ------------------------------------------------------------------------ */
  function init() {
    renderKPIs();
    renderYearMatrixTable("table-proposicoes-wrap", "Proposições", DATA.tabelaProposicoes);
    renderYearMatrixTable("table-eventos-wrap", "Eventos", DATA.tabelaEventos);
    renderApoioTables();
    renderEixos();

    initPhotoSlots();
    initScrollytelling();

    // Demais gráficos
    CHARTS.renderProdutividadeCharts(
      document.getElementById("chart-serv-com"),
      document.getElementById("chart-prop-serv")
    );
    CHARTS.renderOrganograma(document.getElementById("chart-organograma"));
    CHARTS.renderProducaoComparativa(document.getElementById("chart-volume-comparativo"), activeVolumeMode);
    CHARTS.renderEventosComposicao(document.getElementById("chart-eventos-composicao"));
    CHARTS.renderEquipeApoioCharts(
      document.getElementById("chart-apoio-crescimento"),
      document.getElementById("chart-apoio-tipos")
    );
    CHARTS.renderAcoesOverview(
      document.getElementById("chart-eixos-resumo"),
      document.getElementById("chart-parceiros"),
      document.getElementById("partner-chips"),
      activePartnerFilter,
      setPartnerFilter
    );
    CHARTS.renderTransicaoTech(document.getElementById("chart-transicao-tech"));

    // Abas do gráfico comparativo da Seção 3
    document.querySelectorAll("[data-volume-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeVolumeMode = btn.dataset.volumeTab;
        document.querySelectorAll("[data-volume-tab]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.volumeTab === activeVolumeMode);
        });
        CHARTS.renderProducaoComparativa(document.getElementById("chart-volume-comparativo"), activeVolumeMode);
      });
    });

    // Limpar filtro de unidades parceiras
    const clearBtn = document.getElementById("clear-filter-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        activePartnerFilter = null;
        applyPartnerFilter();
        CHARTS.renderAcoesOverview(
          document.getElementById("chart-eixos-resumo"),
          document.getElementById("chart-parceiros"),
          document.getElementById("partner-chips"),
          null,
          setPartnerFilter
        );
      });
    }

    // Modo Apresentação / Modo Revisão + Imprimir PDF
    const modeBtn = document.getElementById("toggle-mode-btn");
    if (modeBtn) {
      modeBtn.addEventListener("click", () => {
        const isPres = document.body.classList.toggle("presentation-mode");
        modeBtn.classList.toggle("is-active", isPres);
        modeBtn.textContent = isPres ? "Modo Revisão (mostrar notas)" : "Modo Apresentação";
      });
    }

    const printBtn = document.getElementById("print-report-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    initObservers();
    initScrollProgress();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

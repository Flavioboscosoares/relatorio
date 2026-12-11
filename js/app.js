/**
 * Orquestração de interatividade, scrollytelling sticky, tabelas dinâmicas,
 * pré-visualização local de fotos e alternância Modo Revisão / Apresentação.
 */
(function () {
  const DATA = window.DECOM_DATA;
  const CHARTS = window.DECOM_CHARTS;

  let activeScrollyStep = "comissoes";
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

    async function getAll() {
      try {
        const db = await openDB();
        if (!db) return {};
        return await new Promise((resolve) => {
          const result = {};
          const tx = db.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).openCursor();
          req.onsuccess = (ev) => {
            const cursor = ev.target.result;
            if (cursor) {
              result[String(cursor.key)] = cursor.value;
              cursor.continue();
            } else {
              resolve(result);
            }
          };
          req.onerror = () => resolve({});
        });
      } catch (_) {
        return {};
      }
    }

    return { get, set, remove, getAll };
  })();

  function parseStoredPhoto(entry) {
    if (typeof entry === "string" && entry) {
      return { dataUrl: entry, savedToDisk: false };
    }
    if (entry && typeof entry === "object" && typeof entry.dataUrl === "string" && entry.dataUrl) {
      return { dataUrl: entry.dataUrl, savedToDisk: Boolean(entry.savedToDisk) };
    }
    return null;
  }

  function getImageExtension(dataUrl) {
    const match = /^data:(image\/[a-zA-Z0-9.+-]+);/i.exec(dataUrl || "");
    const mime = match ? match[1].toLowerCase() : "";
    if (mime === "image/png") return "png";
    if (mime === "image/webp") return "webp";
    if (mime === "image/gif") return "gif";
    return "jpg";
  }

  async function updateSavePhotosButton() {
    const btn = document.getElementById("save-photos-btn");
    if (!btn) return;

    const allStored = await PhotoStore.getAll();
    let totalCount = 0;
    let pendingCount = 0;

    Object.entries(allStored).forEach(([id, raw]) => {
      if (!DATA.imagens || !DATA.imagens[id]) return;
      const parsed = parseStoredPhoto(raw);
      if (!parsed) return;
      totalCount += 1;
      if (!parsed.savedToDisk) pendingCount += 1;
    });

    btn.classList.toggle("has-pending", pendingCount > 0);
    if (pendingCount > 0) {
      btn.textContent = `Salvar fotos no projeto (${pendingCount})`;
    } else if (totalCount > 0) {
      btn.textContent = `Salvar fotos no projeto (${totalCount} salvas)`;
    } else {
      btn.textContent = "Salvar fotos no projeto";
    }
  }

  async function savePhotosToProject() {
    const btn = document.getElementById("save-photos-btn");
    const allStored = await PhotoStore.getAll();
    const validEntries = [];

    Object.entries(allStored).forEach(([id, raw]) => {
      if (!DATA.imagens || !DATA.imagens[id]) return;
      const parsed = parseStoredPhoto(raw);
      if (parsed) validEntries.push([id, parsed]);
    });

    if (validEntries.length === 0) {
      window.alert("Nenhuma foto nova foi arrastada ainda. Arraste ou clique nas molduras da página para adicionar as imagens antes de salvar.");
      return;
    }

    const pendingEntries = validEntries.filter(([, item]) => !item.savedToDisk);
    const entriesToSave = pendingEntries.length > 0 ? pendingEntries : validEntries;

    if (typeof window.showDirectoryPicker !== "function") {
      window.alert("Para salvar diretamente na pasta do projeto, abra o site no Google Chrome ou Microsoft Edge no computador.");
      return;
    }

    let rootDir;
    try {
      rootDir = await window.showDirectoryPicker({ mode: "readwrite" });
    } catch (err) {
      if (err && err.name === "AbortError") return;
      window.alert("Não foi possível acessar a pasta selecionada.");
      return;
    }

    let jsDir;
    let dataFileHandle;
    try {
      jsDir = await rootDir.getDirectoryHandle("js");
      dataFileHandle = await jsDir.getFileHandle("data.js");
    } catch (_) {
      window.alert("Pasta inválida. Selecione a pasta raiz do projeto (Relatório), onde ficam index.html, js/ e imagens/.");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Salvando fotos...";
    }

    try {
      const imagensDir = await rootDir.getDirectoryHandle("imagens", { create: true });
      const dataFile = await dataFileHandle.getFile();
      let dataText = await dataFile.text();
      let savedCount = 0;

      for (const [id, item] of entriesToSave) {
        const res = await fetch(item.dataUrl);
        const blob = await res.blob();
        const ext = getImageExtension(item.dataUrl);
        const fileName = `${id}.${ext}`;

        const imgHandle = await imagensDir.getFileHandle(fileName, { create: true });
        const writable = await imgHandle.createWritable();
        await writable.write(blob);
        await writable.close();

        const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const srcRegex = new RegExp(`("${escapedId}"\\s*:\\s*\\{\\s*[\\r\\n]+\\s*src:\\s*)"[^"]*"`);
        if (srcRegex.test(dataText)) {
          dataText = dataText.replace(srcRegex, `$1"imagens/${fileName}"`);
        }

        await PhotoStore.set(id, { dataUrl: item.dataUrl, savedToDisk: true });
        savedCount += 1;
      }

      const dataWritable = await dataFileHandle.createWritable();
      await dataWritable.write(dataText);
      await dataWritable.close();

      window.alert(`${savedCount} foto(s) gravada(s) em imagens/ e registradas em js/data.js com sucesso. Agora peça no chat para publicar na Vercel.`);
    } catch (err) {
      console.error(err);
      window.alert("Ocorreu um erro ao gravar os arquivos na pasta do projeto. Verifique as permissões e tente novamente.");
    } finally {
      if (btn) btn.disabled = false;
      await updateSavePhotosButton();
    }
  }

  /* ------------------------------------------------------------------------
     Molduras de imagem (.photo-slot) com drag-and-drop e clique para testar fotos
     ------------------------------------------------------------------------ */
  async function initPhotoSlots() {
    const slots = document.querySelectorAll("[data-photo-slot]");
    for (const slot of slots) {
      const id = slot.getAttribute("data-photo-slot");
      const meta = DATA.imagens[id];
      if (!meta) continue;

      const stored = meta.src ? null : parseStoredPhoto(await PhotoStore.get(id));
      const savedPreview = stored ? stored.dataUrl : "";
      const imageUrl = meta.src || savedPreview || "";
      renderPhotoSlot(slot, id, meta, imageUrl, Boolean(savedPreview && !meta.src));
      attachPhotoSlotEvents(slot, id, meta);
    }
    await updateSavePhotosButton();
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
          renderPhotoSlot(slot, id, meta, meta.src || "", false);
          await updateSavePhotosButton();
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
        await PhotoStore.set(id, { dataUrl, savedToDisk: false });
        renderPhotoSlot(slot, id, meta, dataUrl, true);
        await updateSavePhotosButton();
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
     Seção 3 — KPIs e contadores animados
     ------------------------------------------------------------------------ */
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

  function renderTemporariasDestaque() {
    const container = document.getElementById("temporarias-destaque");
    const temp = DATA.comissoesTemporariasDestaque;
    const cotem = DATA.cotem;
    if (!container || (!temp && !cotem)) return;

    const cotemHtml = cotem
      ? `
      <div class="section-header cotem-overview-header">
        <span class="section-kicker">${cotem.kicker}</span>
        <h3 class="section-title" style="font-size: clamp(26px, 3.2vw, 38px);">${cotem.titulo}</h3>
        <p class="section-lead">${cotem.subtitulo}</p>
      </div>

      <div class="coata-kpis">
        ${(cotem.tipos || [])
          .map(
            (t) => `
          <div class="coata-kpi-card">
            <strong>${fmtInt(t.quantidade)}</strong>
            <span>${t.tipo} (${fmtDec(t.pct, 1)}% do total)</span>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="chart-card cotem-chart-card">
        <div class="chart-header">
          <div>
            <h3 class="chart-title">Distribuição por tipo de colegiado</h3>
            <p class="chart-subtitle">Total consolidado na 57ª Legislatura (2023–2026)</p>
          </div>
          <span class="chart-badge">Total: ${fmtInt(cotem.total)} colegiados</span>
        </div>
        <div class="chart-svg-wrap" id="chart-cotem-tipos"></div>
      </div>
    `
      : "";

    if (!temp) {
      container.innerHTML = cotemHtml;
      return;
    }

    const gt = temp.reformaTributaria;
    const pne = temp.pne;
    const cpis = temp.cpis;
    const seminariosItem = (pne.frentesTrabalho || []).find((f) => f.id === "seminariosEstaduais");
    const internasItem = (pne.frentesTrabalho || []).find((f) => f.id === "reunioesTecnicas");

    const cpisHtml = cpis
      ? `
        <!-- Caso 3: Comissões Parlamentares de Inquérito (CPIs) -->
        <article class="temp-case-card" id="${cpis.id}">
          <div class="temp-case-head is-single">
            <div class="temp-case-text">
              <span class="chart-badge">${cpis.badge}</span>
              <h4 class="temp-case-title">${cpis.titulo}</h4>
              <p class="temp-case-desc">${cpis.descricao}</p>
              <div class="temp-callout">${cpis.destaqueCaso}</div>
            </div>
          </div>

          <div class="temp-mini-kpis">
            ${(cpis.metricas || [])
              .map(
                (m) => `
              <div class="temp-mini-kpi">
                <strong>${m.valor}</strong>
                <span>${m.rotulo}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </article>
      `
      : "";

    const agendaIntlHtml = (pne.agendaInternacional || [])
      .map(
        (item) => `
          <div class="temp-compact-item">
            <strong>${fmtInt(item.quantidade)}</strong>
            <span>${item.label}</span>
          </div>
        `
      )
      .join("");

    container.innerHTML = `
      ${cotemHtml}
      <div class="section-header temp-section-header">
        <span class="section-kicker">${temp.kicker}</span>
        <h3 class="section-title" style="font-size: clamp(26px, 3.2vw, 38px);">${temp.titulo}</h3>
        <p class="section-lead temp-intro">${temp.introducao}</p>
      </div>

      <div class="temp-cases-stack">
        <!-- Caso 1: GT Regulamentação da Reforma Tributária -->
        <article class="temp-case-card" id="${gt.id}">
          <div class="temp-case-head">
            <div class="temp-case-text">
              <span class="chart-badge">${gt.badge}</span>
              <h4 class="temp-case-title">${gt.titulo}</h4>
              <p class="temp-case-desc">${gt.descricao}</p>
              <div class="temp-callout">${gt.destaqueHistorico}</div>
            </div>
            <div class="photo-slot" data-photo-slot="${gt.fotoSlotId}" data-ratio="16/9"></div>
          </div>

          <div class="temp-mini-kpis">
            <div class="temp-mini-kpi">
              <strong>${gt.duracaoTotalTexto}</strong>
              <span>de trabalho em ${fmtInt(gt.diasFuncionamento)} dias</span>
            </div>
            <div class="temp-mini-kpi">
              <strong>${fmtInt(gt.totalExpositoresRepresentantes)}</strong>
              <span>expositores e representantes recebidos</span>
            </div>
            <div class="temp-mini-kpi">
              <strong>${gt.custoExpositoresTexto}</strong>
              <span>custo com expositores e representantes</span>
            </div>
            <div class="temp-mini-kpi">
              <strong>${fmtInt(gt.documentosEscritos)}</strong>
              <span>documentos de ${fmtInt(gt.entidadesContribuicoesEscritas)} entidades</span>
            </div>
          </div>

          <div class="temp-case-body">
            <div class="temp-subpanel">
              <div>
                <div class="temp-subpanel-head">
                  <h5>Distribuição das ${gt.duracaoTotalTexto} por atividade</h5>
                  <span>Quantidade de encontros indicada entre parênteses</span>
                </div>
                <div class="chart-svg-wrap" id="chart-temp-gt-horas"></div>
              </div>
              <p class="temp-panel-footnote">* Mesas de diálogo contabilizam ocorrências simultâneas; duração total inclui reunião de instalação e coletiva de imprensa.</p>
            </div>

            <div class="temp-subpanel">
              <div>
                <div class="temp-subpanel-head">
                  <h5>Participação social recebida (${fmtInt(gt.totalExpositoresRepresentantes)} pessoas)</h5>
                  <span>Representantes em mesas de diálogo e expositores em audiências</span>
                </div>
                <div class="chart-svg-wrap" id="chart-temp-gt-part"></div>
              </div>
              <div class="temp-compact-strip">
                <div class="temp-compact-item">
                  <strong>${fmtInt(gt.entidadesContribuicoesEscritas)}</strong>
                  <span>entidades/especialistas enviaram sugestões por escrito</span>
                </div>
                <div class="temp-compact-item">
                  <strong>${fmtInt(gt.documentosEscritos)}</strong>
                  <span>documentos recebidos por escrito</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        <!-- Caso 2: Comissão Especial do PNE -->
        <article class="temp-case-card" id="${pne.id}">
          <div class="temp-case-head">
            <div class="temp-case-text">
              <span class="chart-badge">${pne.badge}</span>
              <h4 class="temp-case-title">${pne.titulo}</h4>
              <p class="temp-case-desc">${pne.descricao}</p>
            </div>
            <div class="photo-slot" data-photo-slot="${pne.fotoSlotId}" data-ratio="16/9"></div>
          </div>

          <div class="temp-mini-kpis">
            <div class="temp-mini-kpi">
              <strong>${pne.duracaoReunioesTexto}</strong>
              <span>de reuniões realizadas</span>
            </div>
            <div class="temp-mini-kpi">
              <strong>${fmtInt(pne.totalEmendas)}</strong>
              <span>emendas parlamentares analisadas</span>
            </div>
            <div class="temp-mini-kpi">
              <strong>${fmtInt(pne.expositoresOuvidos)}</strong>
              <span>expositores ouvidos</span>
            </div>
            <div class="temp-mini-kpi">
              <strong>${fmtInt(seminariosItem ? seminariosItem.quantidade : 27)}</strong>
              <span>seminários estaduais (todas as UFs)</span>
            </div>
          </div>

          <div class="temp-case-body">
            <div class="temp-subpanel">
              <div>
                <div class="temp-subpanel-head">
                  <h5>Composição das ${fmtInt(pne.totalEmendas)} emendas parlamentares</h5>
                  <span>Projeto de Lei vs. Substitutivo do Relator</span>
                </div>
                <div class="chart-svg-wrap" id="chart-temp-pne-emendas"></div>
              </div>
              <div class="temp-compact-strip">
                ${agendaIntlHtml}
              </div>
            </div>

            <div class="temp-subpanel">
              <div>
                <div class="temp-subpanel-head">
                  <h5>Frentes de debate e articulação técnica</h5>
                  <span>Reuniões, seminários estaduais e audiências</span>
                </div>
                <div class="chart-svg-wrap" id="chart-temp-pne-frentes"></div>
              </div>
              <p class="temp-panel-footnote">${internasItem ? `Reuniões técnicas internas (${fmtInt(internasItem.quantidade)}): Presidente, Relator, Secretaria da Comissão e Consultoria Legislativa.` : ""}</p>
            </div>
          </div>
        </article>
        ${cpisHtml}
      </div>
    `;
  }

  function renderCoataSection() {
    const container = document.getElementById("coata-section");
    const coata = DATA.coata;
    if (!container || !coata || Array.isArray(coata)) return;

    const resumo = coata.resumo || {};

    container.innerHTML = `
      <div class="section-header coata-header">
        <span class="section-kicker">${coata.kicker}</span>
        <h3 class="section-title" style="font-size: clamp(26px, 3.2vw, 38px);">${coata.titulo}</h3>
        <p class="section-lead">${coata.subtitulo}</p>
      </div>

      <div class="coata-kpis">
        <div class="coata-kpi-card">
          <strong>${fmtInt(resumo.totalEventos)}</strong>
          <span>Eventos apoiados em plenários (2023–2026)</span>
        </div>
        <div class="coata-kpi-card">
          <strong>${fmtInt(resumo.totalEventosComissoes)}</strong>
          <span>Eventos de Comissões (${fmtDec(resumo.pctComissoes, 1)}% do total)</span>
        </div>
        <div class="coata-kpi-card">
          <strong>${fmtInt(resumo.totalEventosOutros)}</strong>
          <span>Eventos de Outros órgãos (${fmtDec(resumo.pctOutros, 1)}% do total)</span>
        </div>
        <div class="coata-kpi-card">
          <strong>${fmtInt(resumo.totalProcessos)}</strong>
          <span>Processos administrativos despachados (2023–2026)</span>
        </div>
      </div>

      <div class="coata-charts-grid">
        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h3 class="chart-title">Eventos apoiados em plenários por ano</h3>
              <p class="chart-subtitle">Comissões vs. outros órgãos (2023–2026)</p>
            </div>
            <span class="chart-badge">Total: ${fmtInt(resumo.totalEventos)}</span>
          </div>
          <div class="chart-svg-wrap" id="chart-coata-eventos"></div>
        </div>

        <div class="chart-card">
          <div class="chart-header">
            <div>
              <h3 class="chart-title">Processos administrativos despachados por ano</h3>
              <p class="chart-subtitle">Volume anual tramitado pela COATA (2023–2026)</p>
            </div>
            <span class="chart-badge">Total: ${fmtInt(resumo.totalProcessos)}</span>
          </div>
          <div class="chart-svg-wrap" id="chart-coata-processos"></div>
        </div>
      </div>
    `;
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
              ${d.unidades.map((u) => `<button type="button" class="unit-tag" data-filter-unit="${u}" aria-pressed="false">${u}</button>`).join("")}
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
                ${item.unidades.map((u) => `<button type="button" class="unit-tag" data-filter-unit="${u}" aria-pressed="false">${u}</button>`).join("")}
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
      setPartnerFilter,
      true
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

    document.querySelectorAll("#eixos-container [data-filter-unit]").forEach((btn) => {
      const isMatch = Boolean(activePartnerFilter && btn.getAttribute("data-filter-unit") === activePartnerFilter);
      btn.setAttribute("aria-pressed", String(isMatch));
      btn.classList.toggle("is-active", isMatch);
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

    const stage = document.getElementById("scrolly-chart-stage");
    if (!stage) return;
    if (stepKey === "comissoes") CHARTS.renderComissoesChart(stage);
    else if (stepKey === "servidores") CHARTS.renderServidoresChart(stage);
    else if (stepKey === "proposicoes") CHARTS.renderProposicoesChart(stage);
    else if (stepKey === "tesoura") CHARTS.renderTesouraChart(stage);
  }

  function initScrollytelling() {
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
  function setBoundText(key, text) {
    document.querySelectorAll(`[data-bind="${key}"]`).forEach((node) => {
      node.textContent = text;
    });
  }

  function fmtInt(n) {
    return Math.round(n).toLocaleString("pt-BR");
  }

  function fmtDec(n, digits = 1) {
    return Number(n).toLocaleString("pt-BR", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function fmtSigned(n) {
    return `${n > 0 ? "+" : ""}${n}`;
  }

  function renderBoundMetrics() {
    // 1. Pílulas da Capa (hero-highlights)
    const eixosCapa = DATA.eixos || [];
    const totalAcoes = eixosCapa.reduce((sum, e) => sum + e.destaques.length + e.demais.length, 0);
    setBoundText("hero-acoes-num", fmtInt(totalAcoes));
    setBoundText("hero-acoes-label", `Ações do Departamento (${fmtInt(eixosCapa.length)} eixos estratégicos)`);

    const volCapa = DATA.volumeResumo;
    if (volCapa && volCapa.conclusivos) {
      setBoundText("hero-conclusivos-num", fmtInt(volCapa.conclusivos.total));
      setBoundText("hero-conclusivos-label", "Projetos aprovados conclusivamente na legislatura");
    }
    if (volCapa && volCapa.horas) {
      setBoundText("hero-horas-num", `${fmtInt(volCapa.horas.total)} h`);
      setBoundText("hero-horas-label", "Horas totais em reuniões na legislatura");
    }

    // 2. Cards derivados (Seção 2)
    const servCom = DATA.series.servidoresPorComissao || [];
    if (servCom.length >= 2) {
      const scFirst = servCom[0];
      const scLast = servCom[servCom.length - 1];
      const scBase = typeof scFirst.valorExato === "number" ? scFirst.valorExato : scFirst.valor;
      const scEnd = typeof scLast.valorExato === "number" ? scLast.valorExato : scLast.valor;
      const scPct = scBase > 0 ? ((scEnd - scBase) / scBase) * 100 : 0;
      const verb = scPct <= 0 ? "Redução" : "Variação";
      setBoundText("derived-serv-com-val", `${fmtDec(scFirst.valor, 2)} → ${fmtDec(scLast.valor, 2)}`);
      setBoundText(
        "derived-serv-com-caption",
        `${verb} de ${fmtDec(Math.abs(scPct), 1)}% na média de servidores efetivos lotados diretamente nas secretarias das comissões permanentes entre ${scFirst.ano} (${fmtInt(scFirst.servidores)} ÷ ${fmtInt(scFirst.comissoes)}) e ${scLast.ano} (${fmtInt(scLast.servidores)} ÷ ${fmtInt(scLast.comissoes)}), excluindo COPER direta, CMO, Parlasul e demais coordenações.`
      );
    }

    const propServ = DATA.series.proposicoesPorServidor || [];
    if (propServ.length >= 2) {
      const psFirst = propServ[0];
      const psLast = propServ[propServ.length - 1];
      const psBase = typeof psFirst.valorExato === "number" ? psFirst.valorExato : psFirst.valor;
      const psEnd = typeof psLast.valorExato === "number" ? psLast.valorExato : psLast.valor;
      const psPct = psBase > 0 ? Math.round(((psEnd - psBase) / psBase) * 100) : 0;
      const verb = psPct >= 0 ? "Aumento" : "Redução";
      const parcialSuffix = psLast.ano === 2026 ? "; dados de 2026 até 9/12" : "";
      setBoundText("derived-prop-serv-val", `${fmtDec(psFirst.valor, 2)} → ${fmtDec(psLast.valor, 2)}`);
      setBoundText(
        "derived-prop-serv-caption",
        `${verb} de ${Math.abs(psPct)}% na produção conclusiva por servidor efetivo entre ${psFirst.ano} (${fmtInt(psFirst.proposicoes)} ÷ ${fmtInt(psFirst.servidores)}) e ${psLast.ano} (${fmtInt(psLast.proposicoes)} ÷ ${fmtInt(psLast.servidores)}${parcialSuffix}).`
      );
    }

    // 3. Volume Legislativo e Eventos (Seção 3)
    const vol = DATA.volumeResumo;
    if (vol) {
      const sinalPar = vol.pareceres.crescimento23a26Pct > 0 ? "+" : "";
      setBoundText("vol-pareceres-badge", `Total: ${fmtInt(vol.pareceres.total)} • ${sinalPar}${fmtDec(vol.pareceres.crescimento23a26Pct, 1)}%`);
      setBoundText("vol-conclusivos-badge", `Total: ${fmtInt(vol.conclusivos.total)}`);
      setBoundText(
        "vol-req-subtitle",
        `Volume anual com pico em ${vol.reqProcedimentais.picoAno === 2026 ? "2026*" : vol.reqProcedimentais.picoAno} (${fmtDec(vol.reqProcedimentais.pctPicoTotal, 1)}% do quadriênio)`
      );
      setBoundText("vol-req-badge", `Total: ${fmtInt(vol.reqProcedimentais.total)}`);
      setBoundText("vol-reunioes-badge", `Total: ${fmtInt(vol.reunioes.total)}`);
      setBoundText("vol-reunioes-perfil-title", `Perfil das ${fmtInt(vol.reunioes.total)} reuniões (2023–2026*)`);
      setBoundText("vol-horas-subtitle", `Carga horária anual • média de ${vol.horas.mediaPorReuniaoTexto} por reunião`);
      setBoundText("vol-horas-badge", `Total: ${fmtInt(vol.horas.total)} h`);
      setBoundText("vol-convidados-badge", `Total: ${fmtInt(vol.convidados.total)}`);
    }

    // 4. Equipe de Apoio (Seção 3)
    const apoioPcts = (DATA.equipeApoioResumo || [])
      .filter((r) => r.v2025 > 0 && typeof r.v2026 === "number")
      .map((r) => Math.round(((r.v2026 - r.v2025) / r.v2025) * 100));
    if (apoioPcts.length > 0) {
      const minP = Math.min(...apoioPcts);
      const maxP = Math.max(...apoioPcts);
      setBoundText(
        "apoio-crescimento-badge",
        minP === maxP ? `${fmtSigned(minP)}%` : `${fmtSigned(minP)}% a ${fmtSigned(maxP)}%`
      );
    }
    const tipos = DATA.equipeApoioTipos || [];
    const sumT25 = tipos.reduce((s, r) => s + r.v2025, 0);
    const sumT26 = tipos.reduce((s, r) => s + r.v2026, 0);
    setBoundText("apoio-tipos-subtitle", `Comparativo detalhado por categoria (${fmtInt(sumT25)} em 2025 → ${fmtInt(sumT26)} em 2026)`);

    const comp = DATA.equipeApoioComplementar;
    if (comp) {
      setBoundText("apoio-complement-num", fmtInt(comp.orientacoesTecnicas));
      setBoundText("apoio-complement-title", comp.titulo);
      setBoundText("apoio-complement-badge", comp.badge);
      setBoundText("apoio-complement-desc", comp.descricao);
    }

    // 5. Resumo dos Eixos (Seção 4)
    const eixos = DATA.eixos || [];
    const totalDest = eixos.reduce((s, e) => s + e.destaques.length, 0);
    const totalDem = eixos.reduce((s, e) => s + e.demais.length, 0);
    setBoundText("acoes-total-title", `Distribuição das ${fmtInt(totalDest + totalDem)} iniciativas por eixo estratégico`);
    setBoundText("acoes-total-subtitle", `${fmtInt(totalDest)} entregas estruturantes em destaque + ${fmtInt(totalDem)} demais iniciativas implementadas`);
    setBoundText("acoes-eixos-badge", `${eixos.length} Eixos`);
  }

  function init() {
    renderBoundMetrics();
    renderKPIs();
    renderTemporariasDestaque();
    renderCoataSection();
    renderEixos();

    initPhotoSlots();
    initScrollytelling();

    // Demais gráficos
    CHARTS.renderProdutividadeCharts(
      document.getElementById("chart-serv-com"),
      document.getElementById("chart-prop-serv")
    );
    CHARTS.renderOrganograma(document.getElementById("chart-organograma"));
    CHARTS.renderVolumeLegislativoCharts({
      pareceres: document.getElementById("chart-vol-pareceres"),
      conclusivos: document.getElementById("chart-vol-conclusivos"),
      requerimentos: document.getElementById("chart-vol-requerimentos"),
      reunioes: document.getElementById("chart-vol-reunioes"),
      reunioesPerfil: document.getElementById("chart-vol-reunioes-perfil"),
      reunioesMix: document.getElementById("vol-reunioes-mix"),
      horas: document.getElementById("chart-vol-horas"),
      convidados: document.getElementById("chart-vol-convidados")
    });
    CHARTS.renderCotemChart(document.getElementById("chart-cotem-tipos"));
    CHARTS.renderTemporariasCharts(
      document.getElementById("chart-temp-gt-horas"),
      document.getElementById("chart-temp-gt-part"),
      document.getElementById("chart-temp-pne-emendas"),
      document.getElementById("chart-temp-pne-frentes")
    );
    CHARTS.renderEquipeApoioCharts(
      document.getElementById("chart-apoio-crescimento"),
      document.getElementById("chart-apoio-tipos")
    );
    CHARTS.renderCoataCharts(
      document.getElementById("chart-coata-eventos"),
      document.getElementById("chart-coata-processos")
    );
    CHARTS.renderAcoesOverview(
      document.getElementById("chart-eixos-resumo"),
      document.getElementById("chart-parceiros"),
      document.getElementById("partner-chips"),
      activePartnerFilter,
      setPartnerFilter
    );
    CHARTS.renderTransicaoTech(document.getElementById("chart-transicao-tech"));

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
          setPartnerFilter,
          true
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

    const savePhotosBtn = document.getElementById("save-photos-btn");
    if (savePhotosBtn) {
      savePhotosBtn.addEventListener("click", savePhotosToProject);
    }

    initObservers();
    initScrollProgress();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

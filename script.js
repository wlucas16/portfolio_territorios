// =====================================================
// 1. DADOS EDITÁVEIS — ESTADOS E ARQUIVOS
// =====================================================
const REGIOES_INFO = {
  AC: { nome: "Acre", sigla: "AC", arquivo: "mapa_territorios_ac.html" },
  MT: { nome: "Mato Grosso", sigla: "MT", arquivo: "mapa_territorios_mt.html" },
  GO: { nome: "Goiás", sigla: "GO", arquivo: "mapa_territorios_go.html" },
  MS: { nome: "Mato Grosso do Sul", sigla: "MS", arquivo: "mapa_territorios_ms.html" },
  SP: { nome: "São Paulo", sigla: "SP", arquivo: "mapa_territorios_sp.html" },
  RN: { nome: "Rio Grande do Norte", sigla: "RN", arquivo: "mapa_territorios_rn.html" }
};

// Páginas extras lidas automaticamente pelo Painel de Dados e contadores
const PAGINAS_EXTRAS = [
  { chave: "CG", estado: "MS", nome: "Campo Grande (MS)", setorPadrao: "Campo Grande", arquivo: "mapa_territorios_campo_grande_ms.html" },
  { chave: "OUTROS", estado: "OUTROS", nome: "Outros Territórios", setorPadrao: "Outros", arquivo: "mapa_outros_territorios.html" }
];

// Placeholder automático (SVG) caso alguma imagem falhe ao carregar
const IMG_FALLBACK = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'>
    <rect width='640' height='360' fill='#E2E8F0'/>
    <rect x='24' y='24' width='592' height='312' rx='16' fill='#F8FAFC' stroke='#CBD5E1' stroke-width='2' stroke-dasharray='8 8'/>
    <text x='320' y='175' font-family='Arial, sans-serif' font-size='22' font-weight='bold' fill='#0F2942' text-anchor='middle'>Mapa do Território</text>
    <text x='320' y='208' font-family='Arial, sans-serif' font-size='14' fill='#64748B' text-anchor='middle'>Adicione o link da imagem no HTML</text>
  </svg>`
);

// Fallback vazio (os dados reais são carregados automaticamente das páginas mapa_territorios_*.html)
const RESUMO_CONGREGACOES = [];

// Lista dinâmica preenchida automaticamente a partir das páginas mapa_territorios_*.html
let DADOS_CARREGADOS = [...RESUMO_CONGREGACOES];

async function carregarTodosOsCardsAutomatico() {
  const entradas = [
    ...Object.values(REGIOES_INFO).map((r) => ({ ...r, chave: r.sigla, estado: r.sigla, setorPadrao: r.sigla })),
    ...PAGINAS_EXTRAS
  ];
  try {
    const resultados = await Promise.all(
      entradas.map(async (origem) => {
        try {
          const res = await fetch(origem.arquivo);
          if (!res.ok) return [];
          const html = await res.text();
          const doc = new DOMParser().parseFromString(html, "text/html");
          const cards = Array.from(doc.querySelectorAll(".cong-card"));

          return cards.map((card) => {
            const titulo = (card.dataset.title || card.querySelector(".card-title")?.textContent || "").trim();
            const setorEl = card.querySelector(".sector-tag");
            const stateEl = card.querySelector(".state-tag");
            const estadoCard = stateEl ? stateEl.textContent.trim() : origem.estado;
            const setor = origem.chave === "CG"
              ? "Campo Grande"
              : (setorEl ? setorEl.textContent.trim() : origem.setorPadrao);
            const mymaps = card.dataset.mymaps || "#";
            const drive = card.dataset.drive || "#";

            return {
              estado: estadoCard,
              categoria: origem.chave,
              tituloCompleto: titulo,
              numero: "",
              nome: titulo,
              setor,
              mymaps,
              drive
            };
          });
        } catch (e) {
          return [];
        }
      })
    );

    const todos = resultados.flat();
    if (todos.length > 0) {
      DADOS_CARREGADOS = todos;
    }
  } catch (e) {
    // Mantém RESUMO_CONGREGACOES como fallback
  }
}

const STATE_SVG_PATHS = {
  AC: `<path d="M18 52 L55 30 L95 45 L105 68 L60 72 L20 65 Z" fill="#1E4D7B" stroke="#fff" stroke-width="2.5"/>`,
  MT: `<path d="M32 15 L88 18 L98 62 L75 88 L28 80 L22 45 Z" fill="#1E4D7B" stroke="#fff" stroke-width="2.5"/>`,
  GO: `<path d="M40 18 L82 22 L90 55 L70 86 L35 78 L28 48 Z" fill="#1E4D7B" stroke="#fff" stroke-width="2.5"/>`,
  MS: `<path d="M32 20 L78 16 L92 52 L68 88 L30 82 L22 48 Z" fill="#10B981" stroke="#fff" stroke-width="2.5"/>`,
  SP: `<path d="M18 42 L68 28 L102 48 L88 76 L38 78 L20 62 Z" fill="#1E4D7B" stroke="#fff" stroke-width="2.5"/>`,
  RN: `<path d="M22 46 L72 28 L98 44 L86 70 L32 68 Z" fill="#1E4D7B" stroke="#fff" stroke-width="2.5"/>`
};

// =====================================================
// 2. UTILITÁRIOS (MENU, TOAST, COPIAR, WHATSAPP)
// =====================================================
function toggleMenu() {
  document.getElementById("mainNav")?.classList.toggle("open");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2200);
}

function copyText(text) {
  try {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    showToast("Link copiado para a área de transferência!");
  } catch (e) {
    showToast("Não foi possível copiar o link.");
  }
}

function shareWhatsApp(title, url) {
  const msg = encodeURIComponent(`📍 *${title}*\nAcesse o link:\n${url}`);
  window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener");
}

function montarTextoSugestao() {
  const nome = (document.getElementById("fbNome")?.value || "").trim();
  const assunto = document.getElementById("fbAssunto")?.value || "Dúvida / Sugestão";
  const mensagem = (document.getElementById("fbMensagem")?.value || "").trim();
  const cabecalho = nome ? `Olá! Sou *${nome}*.` : "Olá!";
  return `${cabecalho}\n📌 *${assunto} — Portfólio de Território*\n\n${mensagem}`;
}

function enviarSugestao(event) {
  event.preventDefault();
  const numeroDestino = "5567992832050";
  window.open(`https://wa.me/${numeroDestino}?text=${encodeURIComponent(montarTextoSugestao())}`, "_blank", "noopener");
  showToast("Abrindo WhatsApp com sua mensagem...");
}

function copiarSugestao() {
  const mensagem = (document.getElementById("fbMensagem")?.value || "").trim();
  if (!mensagem) return showToast("Escreva sua mensagem antes de copiar.");
  copyText(montarTextoSugestao());
}

// =====================================================
// 3. MODAL (USADO NAS PÁGINAS mapa_territorios_*.html)
// =====================================================
function openCardModal(btn) {
  const card = btn.closest(".cong-card");
  if (!card) return;
  const title = card.dataset.title || "Congregação";
  const subtitle = card.dataset.subtitle || "";
  const imgSrc = card.dataset.img || IMG_FALLBACK;
  const mymaps = card.dataset.mymaps || "#";
  const drive = card.dataset.drive || "#";

  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalSubtitle").textContent = subtitle;
  const img = document.getElementById("modalImg");
  img.src = imgSrc;
  img.setAttribute("referrerpolicy", "no-referrer");
  img.onerror = function() { this.onerror = null; this.src = IMG_FALLBACK; };

  document.getElementById("modalMyMapsLink").href = mymaps;
  document.getElementById("modalMyMapsWa").onclick = () => shareWhatsApp(`${title} (MyMaps)`, mymaps);
  document.getElementById("modalMyMapsCopy").onclick = () => copyText(mymaps);

  document.getElementById("modalDriveLink").href = drive;
  document.getElementById("modalDriveWa").onclick = () => shareWhatsApp(`${title} (Drive)`, drive);
  document.getElementById("modalDriveCopy").onclick = () => copyText(drive);

  document.getElementById("detailModal").classList.add("open");
}

function closeModal() {
  document.getElementById("detailModal")?.classList.remove("open");
}

function filterStateCards() {
  const q = (document.getElementById("stateSearch")?.value || "").toLowerCase();
  document.querySelectorAll(".cong-card").forEach(card => {
    const text = (card.dataset.title + " " + card.dataset.subtitle).toLowerCase();
    card.style.display = text.includes(q) ? "flex" : "none";
  });
}

// =====================================================
// 4. HOME (index.html) — MAPA DO BRASIL E CARDS
// =====================================================
function renderRegions() {
  const grid = document.getElementById("regionsGrid");
  if (!grid) return;

  const counts = {};
  DADOS_CARREGADOS.forEach(i => { counts[i.estado] = (counts[i.estado] || 0) + 1; });

  const stateCards = Object.values(REGIOES_INFO).map(r => `
    <div class="region-card">
      <div class="region-map-box">
        <span class="region-badge">${r.sigla}</span>
        <div class="region-svg-slot" data-uf="${r.sigla}" style="display:grid;place-items:center;width:130px;height:110px;">
          <svg viewBox="0 0 120 100" width="130" height="110" aria-label="Mapa de ${r.nome}">
            ${STATE_SVG_PATHS[r.sigla] || ""}
          </svg>
        </div>
      </div>
      <div class="card-body">
        <div class="card-title">${r.nome}</div>
        <div class="card-meta">${counts[r.sigla] || 0} congregação(ões) cadastrada(s)</div>
        <a class="btn ${r.sigla === 'MS' ? 'btn-accent' : 'btn-primary'}" style="margin-top:auto;" href="${r.arquivo}">Acessar</a>
      </div>
    </div>
  `).join("");

  const campoGrandeCard = `
    <div class="region-card">
      <div class="region-map-box" style="background: linear-gradient(135deg, #ECFDF5, #D1FAE5);">
        <span class="region-badge" style="background: var(--accent);">MS • Capital</span>
        <div id="cgCardMapSlot" class="region-svg-slot" data-uf="MS" style="display:grid;place-items:center;width:130px;height:110px;">
          <svg viewBox="0 0 120 100" width="130" height="110" aria-label="Mapa de Campo Grande - MS">
            ${STATE_SVG_PATHS.MS}
          </svg>
        </div>
      </div>
      <div class="card-body">
        <div class="card-title">Campo Grande (MS)</div>
        <div class="card-meta">Territórios e congregações da capital</div>
        <a class="btn btn-accent" style="margin-top:auto;" href="mapa_territorios_campo_grande_ms.html">Acessar</a>
      </div>
    </div>
  `;

  const outrosCard = `
    <div class="region-card">
      <div class="region-map-box" style="background: linear-gradient(135deg, #F1F5F9, #E2E8F0);">
        <span class="region-badge" style="background: var(--primary);">Brasil</span>
        <div id="outrosCardMapSlot" style="display:grid;place-items:center;width:130px;height:110px;">
          <svg viewBox="0 0 420 400" width="115" height="105" aria-label="Mapa do Brasil - Outros Territórios">
            <path d="M125 65 L210 55 L235 125 L155 155 L95 120 Z" fill="#94A3B8" stroke="#fff" stroke-width="6"/>
            <path d="M210 55 L295 85 L285 155 L235 125 Z" fill="#94A3B8" stroke="#fff" stroke-width="6"/>
            <path d="M295 85 L370 120 L355 190 L285 155 Z" fill="#94A3B8" stroke="#fff" stroke-width="6"/>
            <path d="M235 125 L285 155 L295 225 L230 225 Z" fill="#94A3B8" stroke="#fff" stroke-width="6"/>
            <path d="M230 225 L295 225 L315 275 L255 295 Z" fill="#94A3B8" stroke="#fff" stroke-width="6"/>
            <path d="M195 305 L245 305 L220 355 L175 340 Z" fill="#94A3B8" stroke="#fff" stroke-width="6"/>
            <path d="M35 148 L88 128 L108 158 L72 178 L30 168 Z" fill="#1E4D7B" stroke="#fff" stroke-width="6"/>
            <path d="M125 145 L208 148 L215 215 L155 232 L115 192 Z" fill="#1E4D7B" stroke="#fff" stroke-width="6"/>
            <path d="M212 182 L265 186 L270 238 L220 250 L205 215 Z" fill="#1E4D7B" stroke="#fff" stroke-width="6"/>
            <path d="M150 235 L208 232 L218 286 L172 308 L142 272 Z" fill="#10B981" stroke="#fff" stroke-width="6"/>
            <path d="M218 265 L278 260 L292 296 L232 306 L212 288 Z" fill="#1E4D7B" stroke="#fff" stroke-width="6"/>
            <path d="M338 112 L378 106 L390 128 L352 138 Z" fill="#1E4D7B" stroke="#fff" stroke-width="6"/>
          </svg>
        </div>
      </div>
      <div class="card-body">
        <div class="card-title">Outros Territórios</div>
        <div class="card-meta">Territórios independentes ou agregados</div>
        <a class="btn btn-primary" style="margin-top:auto;" href="mapa_outros_territorios.html">Acessar</a>
      </div>
    </div>
  `;

  grid.innerHTML = stateCards + campoGrandeCard + outrosCard;
}

function initBrazilMap() {
  const wrap = document.querySelector(".brazil-map-wrap");
  if (!wrap) return;
  const tooltip = document.getElementById("mapTooltip");
  const counts = {};
  DADOS_CARREGADOS.forEach(i => { counts[i.estado] = (counts[i.estado] || 0) + 1; });

  function bindEvents(svgRoot) {
    svgRoot.querySelectorAll(".active-state").forEach(path => {
      const uf = path.dataset.uf;
      const info = REGIOES_INFO[uf];
      path.addEventListener("mouseenter", () => {
        tooltip.textContent = `${info.nome} (${uf}) — ${counts[uf] || 0} congregação(ões)`;
        tooltip.classList.add("show");
      });
      path.addEventListener("mousemove", e => {
        tooltip.style.left = `${e.clientX}px`;
        tooltip.style.top = `${e.clientY - 12}px`;
      });
      path.addEventListener("mouseleave", () => tooltip.classList.remove("show"));
      path.addEventListener("click", () => { window.location.href = info.arquivo; });
    });
  }

  fetch("https://unpkg.com/@svg-maps/brazil@2.0.0/brazil.svg")
    .then(res => { if (!res.ok) throw new Error(); return res.text(); })
    .then(svgText => {
      const realSvg = new DOMParser().parseFromString(svgText, "image/svg+xml").querySelector("svg");
      if (!realSvg) throw new Error();
      realSvg.id = "brazilMapSvg";
      realSvg.removeAttribute("width");
      realSvg.removeAttribute("height");
      realSvg.querySelectorAll("path").forEach(p => {
        const uf = (p.id || "").toUpperCase();
        p.classList.add("br-state");
        if (REGIOES_INFO[uf]) {
          p.classList.add("active-state");
          p.dataset.uf = uf;
          if (uf === "MS") p.classList.add("ms-state");
        }
      });
      wrap.innerHTML = "";
      wrap.appendChild(realSvg);
      bindEvents(realSvg);
      updateRegionCardMaps(realSvg);
    })
    .catch(() => {
      const fb = document.getElementById("brazilMapSvg");
      if (fb) bindEvents(fb);
    });
}

function updateRegionCardMaps(realSvg) {
  const svgNS = "http://www.w3.org/2000/svg";
  document.querySelectorAll(".region-svg-slot").forEach(slot => {
    const uf = slot.dataset.uf;
    const src = realSvg.querySelector(`path[id="${uf.toLowerCase()}"]`) || realSvg.querySelector(`path[data-uf="${uf}"]`);
    if (!src) return;
    const bbox = src.getBBox();
    if (!bbox.width || !bbox.height) return;
    const pad = Math.max(bbox.width, bbox.height) * 0.1;
    const mini = document.createElementNS(svgNS, "svg");
    mini.setAttribute("viewBox", `${bbox.x - pad} ${bbox.y - pad} ${bbox.width + pad * 2} ${bbox.height + pad * 2}`);
    mini.setAttribute("width", "130");
    mini.setAttribute("height", "110");
    const clone = document.createElementNS(svgNS, "path");
    clone.setAttribute("d", src.getAttribute("d"));
    clone.setAttribute("fill", uf === "MS" ? "#10B981" : "#1E4D7B");
    clone.setAttribute("stroke", "#FFFFFF");
    clone.setAttribute("stroke-width", String(Math.max(bbox.width, bbox.height) * 0.025));
    clone.setAttribute("stroke-linejoin", "round");
    mini.appendChild(clone);
    slot.innerHTML = "";
    slot.appendChild(mini);
  });

  // Atualiza o card "Outros Territórios" com o mapa real completo do Brasil (svg-maps)
  const outrosSlot = document.getElementById("outrosCardMapSlot");
  if (outrosSlot) {
    const brazilClone = realSvg.cloneNode(true);
    brazilClone.removeAttribute("id");
    brazilClone.setAttribute("width", "115");
    brazilClone.setAttribute("height", "105");
    brazilClone.style.maxWidth = "115px";
    brazilClone.style.height = "auto";
    brazilClone.querySelectorAll("path").forEach(p => {
      p.style.pointerEvents = "none";
    });
    outrosSlot.innerHTML = "";
    outrosSlot.appendChild(brazilClone);
  }
}

// =====================================================
// 5. PAINEL DE DADOS (dados.html)
// =====================================================
function initDataPage() {
  const kpiGrid = document.getElementById("kpiGrid");
  if (!kpiGrid) return;

  const total = DADOS_CARREGADOS.length;
  const cgCount = DADOS_CARREGADOS.filter(i => i.categoria === "CG" || i.setor === "Campo Grande").length;
  const outrosEstadosCount = DADOS_CARREGADOS.filter(i => i.categoria !== "CG" && i.categoria !== "OUTROS" && i.setor !== "Campo Grande").length;
  const outrosTerritoriosCount = DADOS_CARREGADOS.filter(i => i.categoria === "OUTROS" || i.setor === "Outros").length;

  kpiGrid.innerHTML = `
    <div class="kpi-card"><span class="kpi-label">Regiões / Estados</span><span class="kpi-value">${Object.keys(REGIOES_INFO).length}</span><span class="kpi-sub">AC, MT, GO, MS, SP, RN</span></div>
    <div class="kpi-card"><span class="kpi-label">Total de Congregações</span><span class="kpi-value">${total}</span><span class="kpi-sub">Carregadas automaticamente</span></div>
    <div class="kpi-card"><span class="kpi-label">Campo Grande (MS)</span><span class="kpi-value" style="color: var(--accent-dark);">${cgCount}</span><span class="kpi-sub">Capital em destaque</span></div>
    <div class="kpi-card"><span class="kpi-label">Interior &amp; Outros</span><span class="kpi-value">${outrosEstadosCount + outrosTerritoriosCount}</span><span class="kpi-sub">Estados e outros territórios</span></div>
  `;

  // Gráfico de barras: inclui "Campo Grande (MS)" com cor diferente (Verde Esmeralda)
  const labels = ["AC", "MT", "GO", "MS (Interior)", "Campo Grande (MS)", "SP", "RN", "Outros"];
  const counts = [
    DADOS_CARREGADOS.filter(i => i.categoria === "AC").length,
    DADOS_CARREGADOS.filter(i => i.categoria === "MT").length,
    DADOS_CARREGADOS.filter(i => i.categoria === "GO").length,
    DADOS_CARREGADOS.filter(i => i.categoria === "MS").length,
    cgCount,
    DADOS_CARREGADOS.filter(i => i.categoria === "SP").length,
    DADOS_CARREGADOS.filter(i => i.categoria === "RN").length,
    outrosTerritoriosCount
  ];
  const barColors = [
    "#1E4D7B", // AC
    "#1E4D7B", // MT
    "#1E4D7B", // GO
    "#3B82F6", // MS (Interior)
    "#10B981", // Campo Grande (MS) — cor de destaque da capital
    "#1E4D7B", // SP
    "#1E4D7B", // RN
    "#64748B"  // Outros Territórios
  ];

  if (typeof Chart !== "undefined") {
    new Chart(document.getElementById("dataBarChart"), {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Congregações",
          data: counts,
          backgroundColor: barColors,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
      }
    });
    new Chart(document.getElementById("dataDoughnutChart"), {
      type: "doughnut",
      data: {
        labels: ["Campo Grande (MS)", "Estados / MS Interior", "Outros Territórios"],
        datasets: [{
          data: [cgCount, outrosEstadosCount, outrosTerritoriosCount],
          backgroundColor: ["#10B981", "#0F2942", "#64748B"]
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
  renderTable();
}

function renderTable() {
  const tbody = document.getElementById("dataTableBody");
  if (!tbody) return;
  const q = (document.getElementById("tableSearch")?.value || "").toLowerCase();
  const rows = DADOS_CARREGADOS.filter(i => {
    const label = i.tituloCompleto || `Congregação n. ${i.numero} ${i.nome}`;
    return `${i.estado} ${label} ${i.setor}`.toLowerCase().includes(q);
  });
  tbody.innerHTML = rows.map(i => {
    const title = i.tituloCompleto || `Congregação n. ${i.numero} ${i.nome}`;
    const safeTitle = title.replace(/'/g, "\\'");
    return `
      <tr>
        <td><strong>${i.estado}</strong></td>
        <td>${title}</td>
        <td>${i.setor}</td>
        <td>
          <a href="${i.mymaps}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">MyMaps</a>
          <a href="${i.drive}" target="_blank" rel="noopener" class="btn btn-accent btn-sm">Drive</a>
        </td>
        <td>
          <button class="btn btn-wa btn-sm" onclick="shareWhatsApp('${safeTitle}', '${i.mymaps}')">WhatsApp</button>
          <button class="btn btn-outline btn-sm" onclick="copyText('${i.mymaps}')">Copiar</button>
        </td>
      </tr>
    `;
  }).join("");
}

window.addEventListener("load", async () => {
  await carregarTodosOsCardsAutomatico();
  renderRegions();
  initBrazilMap();
  initDataPage();
});

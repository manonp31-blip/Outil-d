/**
 * render.js — Rendu HTML des résultats d'audit
 * Module 5 : Mentions légales (LCEN Art. 6-III)
 */

const STATUS_LABELS = {
  ok:      { badge: 'badge-ok',   dot: 'dot-ok',   text: 'Présent'   },
  partiel: { badge: 'badge-warn', dot: 'dot-warn',  text: 'Incomplet' },
  absent:  { badge: 'badge-fail', dot: 'dot-fail',  text: 'Absent'    },
  na:      { badge: 'badge-na',   dot: 'dot-na',    text: 'N/A'       }
};

const SITE_TYPE_LABELS = {
  btoc:        'BtoC — e-commerce consommateur',
  btob:        'BtoB — commerce inter-entreprises',
  pap:         'PAP / C2C — particulier à particulier',
  marketplace: 'Marketplace / plateforme en ligne',
  vitrine:     'Site vitrine / informationnel'
};

const EDITOR_LABELS = {
  pro_morale:   'Personne morale (société)',
  pro_physique: 'Professionnel personne physique',
  non_pro:      'Non professionnel (régime anonymat)'
};

/* ─────────────────────────────────────────────────────────────────
   Fonction principale de rendu
   ───────────────────────────────────────────────────────────────── */
function render(data, url, siteType, editorProfile) {
  const el = document.getElementById('results');

  const ok      = data.criteria.filter(c => c.status === 'ok').length;
  const partiel = data.criteria.filter(c => c.status === 'partiel').length;
  const absent  = data.criteria.filter(c => c.status === 'absent').length;
  const total   = data.criteria.filter(c => c.status !== 'na').length;

  const score      = data.globalScore;
  const scoreClass = score >= 70 ? 'good' : score >= 40 ? 'warn' : 'bad';
  const riskClass  = data.riskLevel === 'faible'  ? 'risk-low'
                   : data.riskLevel === 'modéré'   ? 'risk-medium'
                   : 'risk-high';

  // ── En-tête ──
  let html = `
  <div class="result-header">
    <div class="result-meta">
      <span>Module 5 · Mentions légales · Audit de</span>
      <a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer">${escHtml(url)}</a>
      <span class="badge-ref">${escHtml(SITE_TYPE_LABELS[siteType] || siteType)}</span>
      <span class="badge-ref">${escHtml(EDITOR_LABELS[editorProfile] || editorProfile)}</span>
    </div>

    <div class="score-grid">
      <div class="metric">
        <div class="metric-label">Score conformité</div>
        <div class="metric-value ${scoreClass}">${Math.round(score)}<span style="font-size:14px">/100</span></div>
      </div>
      <div class="metric">
        <div class="metric-label">Critères présents</div>
        <div class="metric-value good">${ok}<span style="font-size:14px">/${total}</span></div>
      </div>
      <div class="metric">
        <div class="metric-label">Incomplets</div>
        <div class="metric-value warn">${partiel}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Absents</div>
        <div class="metric-value bad">${absent}</div>
      </div>
    </div>

    <div class="risk-banner ${riskClass}">
      <strong>Risque juridique : ${escHtml(data.riskLevel)}</strong> — ${escHtml(data.riskSummary)}
    </div>
  </div>`;

  // ── Détail par critère ──
  const blocs = groupByBloc(data.criteria);
  html += `<div class="section-title">Détail des critères — LCEN Art. 6-III</div>`;

  for (const [blocId, items] of Object.entries(blocs)) {
    const nOk   = items.filter(c => c.status === 'ok').length;
    const nWarn = items.filter(c => c.status === 'partiel').length;
    const nFail = items.filter(c => c.status === 'absent').length;
    const nNa   = items.filter(c => c.status === 'na').length;
    const nApp  = items.filter(c => c.status !== 'na').length;

    html += `
    <div class="bloc-card" id="bloc-${escHtml(blocId)}">
      <div class="bloc-head" onclick="toggleBloc('${escHtml(blocId)}')">
        <div>
          <div class="bloc-title">${escHtml(items[0]?.blocTitle || blocId)}</div>
          <div class="bloc-sub">${escHtml(items[0]?.blocRef || '')}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="bloc-pills">
            ${nOk   > 0 ? `<span class="bloc-count ok">${nOk} ok</span>` : ''}
            ${nWarn > 0 ? `<span class="bloc-count warn">${nWarn} incomplet${nWarn > 1 ? 's' : ''}</span>` : ''}
            ${nFail > 0 ? `<span class="bloc-count fail">${nFail} absent${nFail > 1 ? 's' : ''}</span>` : ''}
            ${nNa > 0 && nApp === 0 ? `<span class="bloc-count na">${nNa} N/A</span>` : ''}
          </div>
          <svg class="bloc-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
      </div>
      <div class="bloc-body">`;

    for (const c of items) {
      const s = STATUS_LABELS[c.status] || STATUS_LABELS.na;
      html += `
        <div class="criterion-row">
          <div class="crit-dot ${s.dot}"></div>
          <div class="crit-body">
            <div class="crit-name">${escHtml(c.name)}</div>
            <div class="crit-ref">${escHtml(c.ref)}</div>
            <div class="crit-detail">${escHtml(c.detail)}</div>
          </div>
          <span class="crit-badge ${s.badge}">${s.text}</span>
        </div>`;
    }

    html += `</div></div>`;
  }

  // ── Recommandations ──
  if (data.recommendations && data.recommendations.length) {
    html += `
    <div class="reco-card">
      <div class="reco-title">Recommandations prioritaires</div>`;
    data.recommendations.forEach((r, i) => {
      html += `
      <div class="reco-item">
        <div class="reco-num">${i + 1}</div>
        <div class="reco-text">${escHtml(r)}</div>
      </div>`;
    });
    html += `</div>`;
  }

  // ── Formulaire de rétractation (rappel réglementaire) ──
  html += `
  <div class="retractation-card">
    <div class="retractation-title">Annexe · Formulaire de rétractation type</div>
    <div class="retractation-sub">
      Modèle réglementaire annexé à l'article R221-1 du Code de la consommation.
      Ce formulaire doit être mis à disposition de l'acheteur lors de toute vente à distance (BtoC).
    </div>
    <div class="retractation-body">MODÈLE DE FORMULAIRE DE RÉTRACTATION
(Veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat.)

À l'attention de <span class="retractation-field">[nom, adresse géographique, télécopieur, e-mail du professionnel]</span> :

Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat
portant sur la vente du bien (*) / pour la prestation de services (*) ci-dessous :

Commandé le (*) / reçu le (*) : <span class="retractation-field">[date]</span>
Nom du (des) consommateur(s) : <span class="retractation-field">[nom]</span>
Adresse du (des) consommateur(s) : <span class="retractation-field">[adresse]</span>
Signature du (des) consommateur(s) (uniquement en cas de notification sur papier) : <span class="retractation-field">[signature]</span>
Date : <span class="retractation-field">[date]</span>

(*) Rayez la mention inutile.
    </div>
  </div>`;

  // ── Actions ──
  html += `
  <div class="action-row">
    <button class="btn-secondary" onclick="app.generateMentions()">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
      </svg>
      Générer les mentions légales conformes
    </button>
    <button class="btn-secondary" onclick="app.exportPDF()">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      Exporter en PDF
    </button>
    <button class="btn-secondary" onclick="app.newAudit()">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <polyline points="1 4 1 10 7 10"/>
        <path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
      </svg>
      Nouvel audit
    </button>
  </div>`;

  el.innerHTML = html;
  el.style.display = 'block';

  // Ouvrir automatiquement les blocs avec des anomalies
  Object.keys(blocs).forEach(blocId => {
    const hasIssue = blocs[blocId].some(c => c.status === 'absent' || c.status === 'partiel');
    if (hasIssue) {
      const card = document.getElementById(`bloc-${blocId}`);
      if (card) card.classList.add('open');
    }
  });

  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ─────────────────────────────────────────────────────────────────
   Utilitaires de rendu
   ───────────────────────────────────────────────────────────────── */
function groupByBloc(criteria) {
  const map = {};
  criteria.forEach(c => {
    if (!map[c.blocId]) map[c.blocId] = [];
    map[c.blocId].push(c);
  });
  return map;
}

function toggleBloc(id) {
  const card = document.getElementById(`bloc-${id}`);
  if (card) card.classList.toggle('open');
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#39;');
}

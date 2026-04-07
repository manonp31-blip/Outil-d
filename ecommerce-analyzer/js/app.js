/**
 * app.js — Analyseur Légal E-commerce
 * Module 5 : Mentions légales (LCEN Art. 6-III)
 *
 * Architecture multi-modules : ce fichier orchestre le module 5.
 * Les modules 1 à 4 seront intégrés progressivement.
 */

const app = (() => {

  let currentType   = 'btoc';
  let currentEditor = 'pro_morale';
  let lastResult    = null;
  let lastUrl       = '';

  /* ── Drag & Drop ──────────────────────────────────────────── */
  const dz = document.getElementById('dropZone');

  dz.addEventListener('dragover', e => {
    e.preventDefault();
    dz.classList.add('dragover');
  });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
  dz.addEventListener('drop', e => {
    e.preventDefault();
    dz.classList.remove('dragover');
    const txt = e.dataTransfer.getData('text/plain') || e.dataTransfer.getData('text/uri-list');
    if (txt) {
      const url = txt.trim().split('\n')[0].trim();
      document.getElementById('urlInput').value = url;
      app.start();
    }
  });

  document.getElementById('urlInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') app.start();
  });

  /* ── Sélecteurs ──────────────────────────────────────────── */
  function setType(btn) {
    document.querySelectorAll('#typePills .pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentType = btn.dataset.type;
  }

  function setEditor(btn) {
    document.querySelectorAll('#editorPills .pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentEditor = btn.dataset.editor;
  }

  /* ── Progression ─────────────────────────────────────────── */
  const STEPS = [
    { pct: 10, msg: 'Connexion au site…' },
    { pct: 28, msg: 'Lecture du site et du pied de page…' },
    { pct: 48, msg: 'Recherche de la page "mentions légales"…' },
    { pct: 68, msg: 'Analyse de conformité LCEN Art. 6-III…' },
    { pct: 84, msg: 'Calcul du score et niveau de risque…' },
    { pct: 95, msg: 'Finalisation du rapport…' }
  ];

  function setProgress(pct, msg) {
    document.getElementById('progressWrap').style.display = 'block';
    document.getElementById('progressInner').style.width  = pct + '%';
    document.getElementById('statusMsg').textContent       = msg;
  }

  function hideProgress() {
    document.getElementById('progressWrap').style.display = 'none';
  }

  function showError(msg) {
    hideProgress();
    const el = document.getElementById('results');
    el.innerHTML = `
      <div class="error-box">
        <strong>Erreur d'analyse</strong><br>
        ${escSafe(msg)}
      </div>`;
    el.style.display = 'block';
  }

  /* ── Construction du prompt ─────────────────────────────── */
  function buildPrompt(url, siteType, editorProfile) {
    const blocs = getCriteriaForProfile(editorProfile);

    const editorLabels = {
      pro_morale:   'Personne morale (société)',
      pro_physique: 'Professionnel personne physique',
      non_pro:      'Non professionnel (régime de protection de l\'anonymat)'
    };

    const siteLabels = {
      btoc:        'BtoC — e-commerce grand public',
      btob:        'BtoB — commerce inter-entreprises',
      pap:         'PAP / C2C — entre particuliers',
      marketplace: 'Marketplace / plateforme en ligne',
      vitrine:     'Site vitrine / informationnel'
    };

    // Liste des critères pour le prompt
    let criteriaList = '';
    blocs.forEach(bloc => {
      criteriaList += `\n\n### ${bloc.title} (${bloc.ref})\n`;
      bloc.criteria.forEach(c => {
        if (c.profiles.includes(editorProfile)) {
          criteriaList += `- ID: ${c.id} | "${c.name}" | Réf: ${c.ref} | Explication: ${c.desc}\n`;
        }
      });
    });

    return `Tu es un expert en droit du commerce électronique français, spécialisé dans la conformité LCEN.

Ta mission : analyser les mentions légales du site suivant selon la LCEN du 21 juin 2004, Art. 6-III.

**Site à auditer :** ${url}
**Type de site :** ${siteLabels[siteType] || siteType}
**Profil de l'éditeur :** ${editorLabels[editorProfile] || editorProfile}

**Contexte légal :**
L'obligation d'afficher des mentions légales résulte de la LCEN de 2004 (Art. 6-III). Tout site Internet, qu'il s'agisse d'e-commerce, de site vitrine ou d'un blog, est soumis à cette obligation. La loi exige un « standard ouvert » facilement accessible. Le contenu diffère selon que l'éditeur est professionnel ou non professionnel.

**Étapes :**
1. Utilise l'outil web_search pour accéder au site ${url}
2. Cherche la page "mentions légales", "mentions-legales", "legal", "informations légales" ou le pied de page
3. Lis attentivement le contenu trouvé

**Critères à vérifier (Cours N. Duburch — Droit de l'internet) :**
${criteriaList}

**Format de réponse — JSON strict, aucun texte avant ou après :**
{
  "globalScore": <entier 0-100>,
  "riskLevel": "faible" | "modéré" | "critique",
  "riskSummary": "<synthèse juridique factuelle en 2 phrases max>",
  "criteria": [
    {
      "id": "<ex. A1>",
      "blocId": "<ex. blocA>",
      "blocTitle": "<titre du bloc>",
      "blocRef": "<référence légale du bloc>",
      "name": "<nom du critère>",
      "ref": "<référence légale précise>",
      "status": "ok" | "partiel" | "absent" | "na",
      "detail": "<constatation factuelle 1-2 phrases : ce qui est présent, ce qui manque, citation si possible>"
    }
  ],
  "recommendations": [
    "<action concrète à mener>",
    "<action concrète à mener>",
    "<action concrète à mener>"
  ]
}

**Règles de notation :**
- "ok" : information présente et complète
- "partiel" : information présente mais incomplète ou mal formulée
- "absent" : information introuvable
- "na" : non applicable pour ce profil/type de site
- Score global = (ok × 1 + partiel × 0.5) / total_applicable × 100
- Risque "faible" si score ≥ 70, "modéré" si 40–69, "critique" si < 40

Réponds UNIQUEMENT avec le JSON. Zéro texte avant, zéro texte après, zéro backticks.`;
  }

  /* ── Lancement de l'analyse ─────────────────────────────── */
  async function start() {
    const urlInput = document.getElementById('urlInput');
    const apiInput = document.getElementById('apiKey');
    let   url      = urlInput.value.trim();
    const apiKey   = apiInput.value.trim();

    if (!url) {
      alert('Veuillez saisir une URL à analyser.');
      return;
    }
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
      urlInput.value = url;
    }
    if (!apiKey) {
      alert('Veuillez renseigner votre clé API Anthropic (sk-ant-…).');
      return;
    }

    lastUrl = url;
    document.getElementById('results').style.display = 'none';
    document.getElementById('analyzeBtn').disabled    = true;

    // Animation de progression
    let stepIdx = 0;
    setProgress(STEPS[0].pct, STEPS[0].msg);
    const stepTimer = setInterval(() => {
      stepIdx = Math.min(stepIdx + 1, STEPS.length - 1);
      setProgress(STEPS[stepIdx].pct, STEPS[stepIdx].msg);
    }, 2400);

    try {
      const prompt = buildPrompt(url, currentType, currentEditor);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type':    'application/json',
          'x-api-key':       apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-beta':  'interleaved-thinking-2025-05-14'
        },
        body: JSON.stringify({
          model:      'claude-sonnet-4-20250514',
          max_tokens: 16000,
          thinking: {
            type:          'enabled',
            budget_tokens: 10000
          },
          tools: [
            { type: 'web_search_20250305', name: 'web_search' }
          ],
          messages: [
            { role: 'user', content: prompt }
          ]
        })
      });

      clearInterval(stepTimer);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `Erreur HTTP ${response.status}`);
      }

      const data = await response.json();

      // Extraire le texte (ignorer les blocs thinking)
      let raw = '';
      for (const block of (data.content || [])) {
        if (block.type === 'text') raw += block.text;
      }

      // Nettoyer et parser le JSON
      raw = raw.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();
      const jsonStart = raw.indexOf('{');
      const jsonEnd   = raw.lastIndexOf('}');
      if (jsonStart === -1 || jsonEnd === -1) {
        throw new Error('La réponse ne contient pas de JSON valide. Réessayez.');
      }
      const parsed = JSON.parse(raw.substring(jsonStart, jsonEnd + 1));

      setProgress(100, 'Rapport généré avec succès.');
      await sleep(350);
      hideProgress();

      lastResult = parsed;
      render(parsed, lastUrl, currentType, currentEditor);

    } catch (err) {
      clearInterval(stepTimer);
      showError(err.message || 'Erreur inconnue. Vérifiez votre clé API et l\'URL saisie.');
    } finally {
      document.getElementById('analyzeBtn').disabled = false;
    }
  }

  /* ── Génération de mentions légales conformes ───────────── */
  async function generateMentions() {
    const apiKey = document.getElementById('apiKey').value.trim();
    if (!apiKey)   { alert('Clé API requise pour cette fonctionnalité.'); return; }
    if (!lastResult) return;

    const missing = (lastResult.criteria || [])
      .filter(c => c.status === 'absent' || c.status === 'partiel')
      .map(c => `- ${c.name} (${c.ref})`)
      .join('\n');

    const editorLabels = {
      pro_morale:   'Personne morale (société)',
      pro_physique: 'Professionnel personne physique',
      non_pro:      'Non professionnel'
    };

    const prompt = `Tu es un juriste spécialisé en droit du commerce électronique français.

Génère un modèle complet de mentions légales CONFORME à la LCEN 2004 (Art. 6-III) pour :
- Site : ${lastUrl}
- Type de site : ${currentType}
- Profil éditeur : ${editorLabels[currentEditor] || currentEditor}

Éléments manquants ou incomplets lors de l'audit :
${missing || 'Aucun élément manquant.'}

Génère un document en Markdown, structuré par sections, avec des champs [entre crochets] à remplir par l'éditeur.
Inclure tous les éléments obligatoires selon l'Art. 6-III de la LCEN.
Ajouter également le formulaire de rétractation type (Annexe R221-1 C. conso.) si le site est BtoC.`;

    const win = window.open('', '_blank');
    win.document.write(`
      <html lang="fr">
        <head><meta charset="UTF-8"><title>Mentions légales conformes — ${escSafe(lastUrl)}</title>
        <style>
          body { font-family: Georgia, serif; max-width: 760px; margin: 40px auto; padding: 0 20px; color: #1a1a18; line-height: 1.8; }
          h1 { font-size: 22px; margin-bottom: 8px; }
          h2 { font-size: 17px; margin-top: 32px; border-bottom: 1px solid #ddd; padding-bottom: 6px; }
          h3 { font-size: 14px; color: #555; }
          p, li { font-size: 14px; }
          .loading { color: #999; font-style: italic; }
        </style></head>
        <body><p class="loading">Génération en cours…</p></body>
      </html>`);

    try {
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type':      'application/json',
          'x-api-key':         apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model:      'claude-sonnet-4-20250514',
          max_tokens: 3000,
          messages:   [{ role: 'user', content: prompt }]
        })
      });
      const d    = await resp.json();
      const text = (d.content || []).filter(b => b.type === 'text').map(b => b.text).join('');

      // Conversion Markdown basique → HTML
      const html = markdownToHtml(text);
      win.document.body.innerHTML = html;
    } catch (e) {
      win.document.body.innerHTML = `<p style="color:red">Erreur : ${escSafe(e.message)}</p>`;
    }
  }

  /* ── Export PDF ─────────────────────────────────────────── */
  function exportPDF() {
    window.print();
  }

  /* ── Nouvel audit ───────────────────────────────────────── */
  function newAudit() {
    document.getElementById('urlInput').value   = '';
    document.getElementById('results').style.display = 'none';
    lastResult = null;
    lastUrl    = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── Utilitaires ────────────────────────────────────────── */
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function escSafe(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function markdownToHtml(md) {
    return md
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm,  '<h2>$1</h2>')
      .replace(/^# (.+)$/gm,   '<h1>$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g,     '<em>$1</em>')
      .replace(/^- (.+)$/gm,    '<li>$1</li>')
      .replace(/(<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
      .replace(/\n\n/g, '</p><p>')
      .replace(/^(?!<[hup])/gm, '')
      .replace(/^(.+)$/gm, (line) => {
        if (/^<[hup]/.test(line)) return line;
        return `<p>${line}</p>`;
      });
  }

  return { start, setType, setEditor, generateMentions, exportPDF, newAudit };

})();

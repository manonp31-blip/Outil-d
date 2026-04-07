/**
 * app.js — Logique principale de l'auditeur LCEN
 * Appel API Anthropic avec outil web_search pour lire le site cible
 */

const app = (() => {

  let currentType   = 'btoc';
  let currentEditor = 'pro_morale';
  let lastResult    = null;
  let lastUrl       = '';

  // ── Drag & drop ──────────────────────────────────────────
  const dz = document.getElementById('dropZone');
  dz.addEventListener('dragover',  e => { e.preventDefault(); dz.classList.add('dragover'); });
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

  // Entrée clavier sur le champ URL
  document.getElementById('urlInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') app.start();
  });

  // ── Sélecteurs ───────────────────────────────────────────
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

  // ── Progression ──────────────────────────────────────────
  const STEPS = [
    { pct: 10, msg: 'Connexion au site en cours…' },
    { pct: 25, msg: 'Lecture des pages du site…' },
    { pct: 45, msg: 'Recherche des mentions légales…' },
    { pct: 65, msg: 'Analyse de conformité LCEN Art. 6-III…' },
    { pct: 80, msg: 'Calcul du score et du niveau de risque…' },
    { pct: 95, msg: 'Finalisation du rapport…' }
  ];

  function setProgress(pct, msg) {
    const bar = document.getElementById('progressBar');
    const inner = document.getElementById('progressInner');
    const row = document.getElementById('statusRow');
    const msgEl = document.getElementById('statusMsg');
    bar.style.display = 'block';
    row.style.display = 'flex';
    inner.style.width = pct + '%';
    msgEl.textContent = msg;
  }

  function hideProgress() {
    document.getElementById('progressBar').style.display = 'none';
    document.getElementById('statusRow').style.display   = 'none';
  }

  function showError(msg) {
    hideProgress();
    const el = document.getElementById('results');
    el.innerHTML = `<div class="error-box"><strong>Erreur d'analyse</strong><br>${escSafe(msg)}</div>`;
    el.style.display = 'block';
  }

  // ── Prompt de l'IA ───────────────────────────────────────
  function buildPrompt(url, siteType, editorProfile) {
    const blocs = getCriteriaForProfile(editorProfile);

    // Construire la liste des critères pour le prompt
    let criteriaList = '';
    blocs.forEach(bloc => {
      criteriaList += `\n\n### ${bloc.title} (${bloc.ref})\n`;
      bloc.criteria.forEach(c => {
        if (c.profiles.includes(editorProfile)) {
          criteriaList += `- ID: ${c.id} | "${c.name}" | Réf: ${c.ref} | Explication: ${c.desc}\n`;
        }
      });
    });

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

    return `Tu es un expert en droit du commerce électronique français, spécialisé dans la conformité LCEN.

Ta mission : analyser les mentions légales du site suivant selon l'article 6-III de la LCEN du 21 juin 2004.

**Site à auditer :** ${url}
**Type de site :** ${siteLabels[siteType] || siteType}
**Profil de l'éditeur :** ${editorLabels[editorProfile] || editorProfile}

**Étapes :**
1. Utilise l'outil de recherche web pour accéder au site ${url}
2. Cherche la page "mentions légales", "mentions-legales", "legal", "informations légales" ou le pied de page du site
3. Lis attentivement le contenu des mentions légales trouvées

**Critères à vérifier (issus du cours N. Duburch — Droit de l'internet) :**
${criteriaList}

**Format de réponse — JSON strict, aucun texte avant ou après :**
{
  "globalScore": <entier 0-100>,
  "riskLevel": "faible" | "modéré" | "critique",
  "riskSummary": "<synthèse juridique en 2 phrases max, précise et factuelle>",
  "criteria": [
    {
      "id": "<ID du critère ex. A1>",
      "blocId": "<ID du bloc ex. blocA>",
      "blocTitle": "<titre du bloc>",
      "blocRef": "<référence légale du bloc>",
      "name": "<nom du critère>",
      "ref": "<référence légale précise>",
      "status": "ok" | "partiel" | "absent" | "na",
      "detail": "<constatation factuelle de 1-2 phrases : ce qui est présent, ce qui manque, citation si possible>"
    }
  ],
  "recommendations": [
    "<recommandation 1 — action concrète à mener>",
    "<recommandation 2>",
    "<recommandation 3>"
  ]
}

**Règles de notation :**
- "ok" : l'information est présente et complète
- "partiel" : l'information est présente mais incomplète ou mal formulée
- "absent" : l'information est introuvable
- "na" : non applicable pour ce profil/type de site
- Score global = (ok × 1 + partiel × 0.5) / total_applicable × 100
- Risque "faible" si score ≥ 70, "modéré" si 40–70, "critique" si < 40

Réponds UNIQUEMENT avec le JSON. Zéro texte avant, zéro texte après, zéro backticks.`;
  }

  // ── Démarrage de l'analyse ────────────────────────────────
  async function start() {
    const url    = document.getElementById('urlInput').value.trim();
    const apiKey = document.getElementById('apiKey').value.trim();

    if (!url) {
      alert('Veuillez saisir une URL à analyser.');
      return;
    }
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      document.getElementById('urlInput').value = 'https://' + url;
    }
    if (!apiKey) {
      alert('Veuillez renseigner votre clé API Anthropic (sk-ant-...).');
      return;
    }

    lastUrl = document.getElementById('urlInput').value.trim();
    document.getElementById('results').style.display = 'none';
    document.getElementById('analyzeBtn').disabled = true;

    // Animation de progression
    let stepIdx = 0;
    setProgress(STEPS[0].pct, STEPS[0].msg);
    const stepTimer = setInterval(() => {
      stepIdx = Math.min(stepIdx + 1, STEPS.length - 1);
      setProgress(STEPS[stepIdx].pct, STEPS[stepIdx].msg);
    }, 2200);

    try {
      const prompt = buildPrompt(lastUrl, currentType, currentEditor);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-beta': 'prompt-caching-2024-07-31'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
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
        throw new Error(errData?.error?.message || `Erreur API HTTP ${response.status}`);
      }

      const data = await response.json();

      // Extraire le texte de la réponse (le JSON attendu)
      let raw = '';
      for (const block of (data.content || [])) {
        if (block.type === 'text') raw += block.text;
      }

      // Nettoyer et parser le JSON
      raw = raw.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();
      const jsonStart = raw.indexOf('{');
      const jsonEnd   = raw.lastIndexOf('}');
      if (jsonStart === -1 || jsonEnd === -1) {
        throw new Error('La réponse de l\'IA ne contient pas de JSON valide. Réessayez.');
      }
      const parsed = JSON.parse(raw.substring(jsonStart, jsonEnd + 1));

      setProgress(100, 'Rapport généré.');
      await sleep(400);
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

  // ── Générer les mentions légales conformes ────────────────
  async function generateMentions() {
    const apiKey = document.getElementById('apiKey').value.trim();
    if (!apiKey) { alert('Clé API requise.'); return; }
    if (!lastResult) return;

    const missing = (lastResult.criteria || [])
      .filter(c => c.status === 'absent' || c.status === 'partiel')
      .map(c => `- ${c.name} (${c.ref})`)
      .join('\n');

    const prompt = `Tu es un juriste spécialisé en droit du commerce électronique français.

Génère un modèle de mentions légales COMPLET et CONFORME à la LCEN 2004 (Art. 6-III) pour le site suivant :

- URL : ${lastUrl}
- Type : ${currentType}
- Profil éditeur : ${currentEditor}

Les éléments suivants étaient manquants ou incomplets lors de l'audit :
${missing || 'Aucun élément manquant'}

Génère un document de mentions légales en Markdown, structuré, avec des champs à remplir entre [crochets] pour les informations spécifiques à l'éditeur.
Inclure tous les éléments obligatoires selon l'Art. 6-III de la LCEN.`;

    const win = window.open('', '_blank');
    win.document.write('<pre style="font-family:sans-serif;padding:20px;white-space:pre-wrap">Génération en cours…</pre>');

    try {
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [{ role: 'user', content: prompt }]
        })
      });
      const d = await resp.json();
      const text = (d.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
      win.document.body.innerHTML = `<pre style="font-family:sans-serif;padding:24px;max-width:800px;white-space:pre-wrap;line-height:1.7">${escSafe(text)}</pre>`;
    } catch (e) {
      win.document.body.innerHTML = `<p style="color:red;padding:20px">Erreur : ${escSafe(e.message)}</p>`;
    }
  }

  // ── Export PDF simple via impression ─────────────────────
  function exportPDF() {
    window.print();
  }

  // ── Nouvel audit ──────────────────────────────────────────
  function newAudit() {
    document.getElementById('urlInput').value = '';
    document.getElementById('results').style.display = 'none';
    lastResult = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── Utilitaires ───────────────────────────────────────────
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
  function escSafe(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  return { start, setType, setEditor, generateMentions, exportPDF, newAudit };

})();

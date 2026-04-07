/**
 * criteria.js — Module 5 : Mentions légales
 * Base légale : LCEN du 21 juin 2004, Art. 6-III
 * Source : Cours Droit de l'internet, N. Duburch
 *
 * Principe : L'obligation d'afficher des mentions légales résulte de la LCEN
 * de 2004 (Art. 6-III). Cette obligation s'impose à tout éditeur de site internet,
 * qu'il s'agisse d'un site e-commerce, vitrine ou informatif.
 *
 * Moyen d'information : La loi exige un « standard ouvert » facilement accessible
 * (lien en pied de page, pop-up, page dédiée).
 */

/* ═══════════════════════════════════════════════════════════════
   GRILLE DE CONFORMITÉ — MENTIONS LÉGALES
   Art. 6-III LCEN 2004
   ═══════════════════════════════════════════════════════════════ */
const CRITERIA_MENTIONS_LEGALES = {

  /* ────────────────────────────────────────────────────────────
     BLOC A — Accessibilité (standard ouvert)
     Commun à tous les profils
     ──────────────────────────────────────────────────────────── */
  blocA: {
    id: 'blocA',
    title: 'Accessibilité des mentions légales',
    ref: 'LCEN 2004, Art. 6-III — Standard ouvert facilement accessible',
    profiles: ['pro_morale', 'pro_physique', 'non_pro'],
    criteria: [
      {
        id: 'A1',
        name: 'Lien "Mentions légales" visible et accessible',
        ref: 'LCEN Art. 6-III — Standard ouvert',
        desc: 'Un lien spécifique doit exister (en pied de page ou à tout endroit facilement accessible). Il peut pointer vers une page dédiée, un pop-up ou une section. L'essentiel est que ce standard soit « facilement accessible ».',
        profiles: ['pro_morale', 'pro_physique', 'non_pro']
      },
      {
        id: 'A2',
        name: 'Page ou section "Mentions légales" dédiée',
        ref: 'LCEN Art. 6-III',
        desc: 'Les mentions légales doivent figurer dans une page ou section clairement identifiée, distincte des CGV ou de la politique de confidentialité.',
        profiles: ['pro_morale', 'pro_physique', 'non_pro']
      }
    ]
  },

  /* ────────────────────────────────────────────────────────────
     BLOC B — Identité : Personne morale (société)
     Art. 6-III, 1° b)
     ──────────────────────────────────────────────────────────── */
  blocB_morale: {
    id: 'blocB_morale',
    title: 'Identité de l\'éditeur — Personne morale',
    ref: 'LCEN Art. 6-III, 1° b)',
    profiles: ['pro_morale'],
    criteria: [
      {
        id: 'B1',
        name: 'Dénomination sociale / raison sociale',
        ref: 'LCEN Art. 6-III, 1° b)',
        desc: 'Le nom complet de la société (ex. : SAS Exemple, SARL MonCommerce) doit figurer explicitement dans les mentions légales.',
        profiles: ['pro_morale']
      },
      {
        id: 'B2',
        name: 'Adresse du siège social',
        ref: 'LCEN Art. 6-III, 1° b)',
        desc: 'L'adresse complète du siège social (numéro, rue, code postal, ville) doit être indiquée.',
        profiles: ['pro_morale']
      },
      {
        id: 'B3',
        name: 'Numéro de téléphone',
        ref: 'LCEN Art. 6-III, 1° b)',
        desc: 'Un numéro de téléphone permettant de contacter l'éditeur professionnel doit être fourni.',
        profiles: ['pro_morale']
      },
      {
        id: 'B4',
        name: 'Numéro d\'inscription RCS ou répertoire des métiers',
        ref: 'LCEN Art. 6-III, 1° b) — si assujettie',
        desc: 'Si la société est immatriculée au Registre du Commerce et des Sociétés ou au répertoire des métiers, ce numéro doit apparaître. Format RCS : « RCS Ville 123 456 789 ».',
        profiles: ['pro_morale']
      },
      {
        id: 'B5',
        name: 'Capital social',
        ref: 'LCEN Art. 6-III, 1° b)',
        desc: 'Le montant du capital social de la société doit être indiqué (ex. : « Capital social : 10 000 € »).',
        profiles: ['pro_morale']
      },
      {
        id: 'B6',
        name: 'Forme juridique de la société',
        ref: 'Droit des sociétés — Papiers d\'affaires (Art. 6-III + obligations complémentaires)',
        desc: 'La forme juridique (SAS, SARL, SA, SNC…) doit figurer, conformément aux obligations des papiers d\'affaires mentionnées par le cours.',
        profiles: ['pro_morale']
      },
      {
        id: 'B7',
        name: 'Numéro de TVA intracommunautaire',
        ref: 'Droit fiscal — Informations supplémentaires (papiers d\'affaires)',
        desc: 'Bien que non listé explicitement dans le texte LCEN, le N° de TVA intracommunautaire relève des « informations supplémentaires » propres au droit fiscal et aux papiers d\'affaires visées par le cours.',
        profiles: ['pro_morale']
      }
    ]
  },

  /* ────────────────────────────────────────────────────────────
     BLOC B — Identité : Personne physique professionnelle
     Art. 6-III, 1° a)
     ──────────────────────────────────────────────────────────── */
  blocB_physique: {
    id: 'blocB_physique',
    title: 'Identité de l\'éditeur — Professionnel personne physique',
    ref: 'LCEN Art. 6-III, 1° a)',
    profiles: ['pro_physique'],
    criteria: [
      {
        id: 'C1',
        name: 'Nom et prénom',
        ref: 'LCEN Art. 6-III, 1° a)',
        desc: 'Le nom et les prénoms complets de la personne physique éditrice doivent être mentionnés.',
        profiles: ['pro_physique']
      },
      {
        id: 'C2',
        name: 'Domicile',
        ref: 'LCEN Art. 6-III, 1° a)',
        desc: 'L'adresse du domicile (ou adresse professionnelle) doit être indiquée.',
        profiles: ['pro_physique']
      },
      {
        id: 'C3',
        name: 'Numéro de téléphone',
        ref: 'LCEN Art. 6-III, 1° a)',
        desc: 'Un numéro de téléphone doit être fourni pour contacter l'éditeur personne physique.',
        profiles: ['pro_physique']
      },
      {
        id: 'C4',
        name: 'Numéro d\'inscription RCS ou répertoire des métiers',
        ref: 'LCEN Art. 6-III, 1° a) — si assujetti',
        desc: 'Si le professionnel est inscrit au RCS ou au répertoire des métiers, ce numéro est obligatoire.',
        profiles: ['pro_physique']
      }
    ]
  },

  /* ────────────────────────────────────────────────────────────
     BLOC B — Identité : Non professionnel (régime d'anonymat)
     Art. 6-III, 2°
     ──────────────────────────────────────────────────────────── */
  blocB_nonpro: {
    id: 'blocB_nonpro',
    title: 'Identité de l\'éditeur — Non professionnel (régime d\'anonymat)',
    ref: 'LCEN Art. 6-III, 2° — Régime de protection de l\'anonymat',
    profiles: ['non_pro'],
    criteria: [
      {
        id: 'D1',
        name: 'Nom ou raison sociale de l\'hébergeur',
        ref: 'LCEN Art. 6-III, 2°',
        desc: 'Les non-professionnels peuvent préserver leur anonymat en ne publiant que les coordonnées de leur hébergeur, à condition de lui avoir communiqué leurs éléments d\'identification personnelle.',
        profiles: ['non_pro']
      },
      {
        id: 'D2',
        name: 'Adresse de l\'hébergeur (régime anonymat)',
        ref: 'LCEN Art. 6-III, 2°',
        desc: 'L\'adresse complète de l\'hébergeur doit être visible pour permettre à l\'autorité compétente d\'obtenir les coordonnées de l\'éditeur si nécessaire.',
        profiles: ['non_pro']
      }
    ]
  },

  /* ────────────────────────────────────────────────────────────
     BLOC C — Direction éditoriale
     Commun aux professionnels (personne morale + physique)
     Art. 6-III, 1° c)
     ──────────────────────────────────────────────────────────── */
  blocC: {
    id: 'blocC',
    title: 'Direction et responsabilité éditoriale',
    ref: 'LCEN Art. 6-III, 1° c)',
    profiles: ['pro_morale', 'pro_physique'],
    criteria: [
      {
        id: 'E1',
        name: 'Nom du directeur de la publication',
        ref: 'LCEN Art. 6-III, 1° c)',
        desc: 'Le nom complet du directeur ou co-directeur de la publication est obligatoire. Il s'agit de la personne légalement responsable des contenus publiés sur le site.',
        profiles: ['pro_morale', 'pro_physique']
      },
      {
        id: 'E2',
        name: 'Nom du responsable de la rédaction (le cas échéant)',
        ref: 'LCEN Art. 6-III, 1° c) — si applicable',
        desc: 'Si la publication comporte une rédaction distincte de la direction, le nom du responsable de la rédaction doit également figurer.',
        profiles: ['pro_morale', 'pro_physique']
      }
    ]
  },

  /* ────────────────────────────────────────────────────────────
     BLOC D — Hébergeur
     Commun à tous les profils
     Art. 6-III, 1° d)
     ──────────────────────────────────────────────────────────── */
  blocD: {
    id: 'blocD',
    title: 'Hébergeur',
    ref: 'LCEN Art. 6-III, 1° d)',
    profiles: ['pro_morale', 'pro_physique', 'non_pro'],
    criteria: [
      {
        id: 'F1',
        name: 'Nom ou raison sociale de l\'hébergeur',
        ref: 'LCEN Art. 6-III, 1° d)',
        desc: 'La dénomination complète de l\'hébergeur (ex. : OVHcloud SAS, Amazon Web Services EMEA SARL) doit être mentionnée dans les mentions légales.',
        profiles: ['pro_morale', 'pro_physique', 'non_pro']
      },
      {
        id: 'F2',
        name: 'Adresse de l\'hébergeur',
        ref: 'LCEN Art. 6-III, 1° d)',
        desc: 'L\'adresse complète du siège social de l\'hébergeur est requise.',
        profiles: ['pro_morale', 'pro_physique', 'non_pro']
      },
      {
        id: 'F3',
        name: 'Numéro de téléphone de l\'hébergeur',
        ref: 'LCEN Art. 6-III, 1° d)',
        desc: 'Le numéro de téléphone de l\'hébergeur doit figurer dans les mentions légales.',
        profiles: ['pro_morale', 'pro_physique', 'non_pro']
      }
    ]
  }

};

/**
 * Retourne les blocs applicables selon le profil éditeur sélectionné.
 * @param {string} editorProfile - 'pro_morale' | 'pro_physique' | 'non_pro'
 * @returns {Array} Liste des blocs filtrés
 */
function getCriteriaForProfile(editorProfile) {
  return Object.values(CRITERIA_MENTIONS_LEGALES).filter(bloc =>
    bloc.profiles.includes(editorProfile)
  );
}

/**
 * Compte le total de critères applicables selon profil.
 * @param {string} editorProfile
 * @returns {number}
 */
function countApplicableCriteria(editorProfile) {
  let total = 0;
  getCriteriaForProfile(editorProfile).forEach(bloc => {
    bloc.criteria.forEach(c => {
      if (c.profiles.includes(editorProfile)) total++;
    });
  });
  return total;
}

export type TheoryModule = { title: string; points: string[]; pitfalls: string[] }

export const THEORY: Record<number, TheoryModule> = {
  1: {
    title: 'Fondements & garde-fous',
    points: [
      'Agent IA = perçoit, raisonne, agit, apprend ; s\'intègre aux outils (CRM/ERP/helpdesk/messagerie) avec supervision humaine.',
      'Pyramide 7 couches : L5 Generative AI (creates, not analyzes) ; L6 Agentic AI (acts, plans, executes) ; L7 AGI (not here yet).',
      'Wavestone : IA prédictive → IA générative → IA agentique. Agentivité = capacité d\'initiative autonome vers un objectif dans un environnement complexe.',
      '3 attributs : autonomie encadrée, objectif explicite (SLA/règles), traçabilité (actions journalisées/auditables).',
      '5 garde-fous : 1) Périmètre étroit (5 lignes / 1 page) 2) Sources traçables (RAG/base versionnée) 3) Évaluation avant prod (taux d\'échec accepté + repli) 4) Humain dans la boucle (qui est alerté, quoi en <2h) 5) Journalisation (qui/quoi/quand/version prompt+modèle).',
      'Les 5 garde-fous NE remplacent PAS le DPO ni la direction juridique.',
      'Différences : chatbot scripté (FAQ, pas d\'outils métier) ; assistant IA (suggestions, guidé par l\'utilisateur) ; agent IA (agit, orchestre, exécute).',
    ],
    pitfalls: [
      'Ne pas confondre "agentivité" (initiative autonome) avec vitesse d\'inférence.',
      'Un POC sur 3 exemples ne valide pas la production.',
      'RAG absent => hallucinations + pas de preuve d\'origine (rédhibitoire en juridique/RH/santé).',
    ],
  },
  2: {
    title: 'SMA : propriétés & comparaisons',
    points: [
      'SMA = <E, O, A, R, Op> + Lois de l\'univers. E=environnement, O=objets passifs situés, A=agents actifs, R=relations, Op=opérations.',
      'Caractéristiques SMA : infos/résolution limitées, pas de contrôle global, données décentralisées, calculs asynchrones.',
      '4 fonctions de l\'agent : Percevoir, Raisonner, Agir, Apprendre (boucle continue).',
      'Agent cognitif : représentation explicite, buts/plans, communication élaborée. Agent réactif : stimulus-réponse, pas de représentation explicite, intelligence pouvant émerger.',
      'Réactif = rapide/fiable sur cas connus ; Délibératif = planifie/anticipe mais plus lent/coûteux.',
      'Propriétés agent intelligent : autonomie, réactivité, pro-activité, capacité sociale.',
      'Systèmes ouverts/distribués/complexes/légataires : savoir reconnaître l\'exemple (marché en ligne, flotte VTC, feux tricolores, wrapper bancaire COBOL).',
    ],
    pitfalls: [
      'Objets O sont passifs ; agents A sont actifs (souvent inversé au QCM).',
      '"Pas de contrôle global" est un marqueur clé des SMA.',
      'Un agent réactif n\'est pas "bête inutile" : l\'intelligence peut émerger de règles simples.',
    ],
  },
  3: {
    title: 'Architectures & algorithmes',
    points: [
      'BDI = Beliefs, Desires, Intentions. Cycle : B ← BRF(P,B) ; D ← options(B,I) ; I ← filter(B,D,I) ; puis plan/exécution.',
      'Architectures : réactive (E→A), délibérative (E*→A), hybride/couche (réactif bas niveau + délibératif haut niveau).',
      'Communication : message passing, tableaux noirs, publication/abonnement, speech acts (KQML/FIPA-ACL).',
      'Coordination : enchères, négociation, votes, planification distribuée (STRIPS/PDDL), mécanismes de consensus.',
      'ReAct = boucle Thought → Action → Observation (raisonnement + outils). Utile pour agents outillés.',
      'Plan-and-Execute : planifier d\'abord, exécuter ensuite (bon pour tâches longues/structurées).',
    ],
    pitfalls: [
      'BDI : Beliefs = ce que l\'agent croit (pas forcément vrai). Desires = objectifs possibles. Intentions = objectifs auxquels il s\'engage.',
      'ReAct n\'est pas "juste un prompt" : c\'est un pattern d\'alternance raison/action.',
    ],
  },
  4: {
    title: 'SMA avancé & concurrence',
    points: [
      'Paradigme Acteur : acteurs isolés, pas de mémoire mutable partagée, messages asynchrones, mailbox FIFO, event loop/behavior.',
      'Asynchrone protège l\'émetteur (non bloquant) ; la pression/backpressure doit être gérée côté récepteur.',
      'Concurrence : race condition, section critique, mutex, sémaphore, deadlock, famine (starvation), barrière.',
      'Mémoire partagée = risque d\'incohérence sans synchronisation ; message passing = isolation plus forte.',
      'Stratégies de résolution de conflits : priorité, arbitrage, verrouillage, ordonnanceur, politiques de retry.',
    ],
    pitfalls: [
      'Mutex = exclusion mutuelle (1 accès). Sémaphore = compteur (N accès).',
      'Deadlock = blocage circulaire ; famine = un agent n\'obtient jamais la ressource.',
    ],
  },
  5: {
    title: 'Déploiement en 7 étapes',
    points: [
      'Les 7 étapes : 1. Cadrer  2. Cartographier  3. Choisir le LLM  4. RAG / Fine-tuning / Hybride  5. Outils & intégrations via MCP  6. Déployer  7. Mesurer.',
      'Étape 1 : périmètre en 5 lignes, KPI, critères de succès, risques, cas d\'usage prioritaire.',
      'Étape 4 (règle d\'or 2026) : commencer par RAG. Fine-tuning pour style/format stable ou limites du RAG. Hybride fréquent (RAG + petit modèle fine-tuné).',
      'Étape 5 : MCP standardise l\'accès outils/contexte (comme LSP pour le code). Un serveur MCP par système.',
      'Étape 6/7 : observabilité (traces, coûts, latence), golden set, évaluation continue, kill switch, human-in-the-loop sur actions sensibles.',
      'Idempotence : une action rejouée ne doit pas créer de double effet (ex. double paiement).',
    ],
    pitfalls: [
      'RAG = données fraîches/traçables ; fine-tuning = comportement/forme. Ne pas inverser.',
      'Kill switch doit permettre d\'arrêter rapidement un agent en dérive.',
      'MCP ne "remplace" pas le LLM : il standardise l\'interface outils/contexte.',
    ],
  },
  6: {
    title: 'Outils, labs & implémentation',
    points: [
      'MCP (Model Context Protocol) : standardise la découverte/appel d\'outils et ressources par les modèles/agents (JSON-RPC, serveurs/outils/ressources).',
      'A2A : interopérabilité/communication agent-à-agent.',
      'Frameworks/orchestration (selon support/labs) : LangGraph (graphes d\'états), LangChain, AutoGen, CrewAI, etc. Choisir selon contrôle, état, multi-agents.',
      'Écosystème : observabilité (LangSmith/Langfuse/OTel), évaluation (Ragas/DeepEval), garde-fous runtime.',
      'Labs/projets : souvent un agent outillé + mémoire + intégrations MCP + tests. En C : notions de concurrence/processus/threads/IPC utiles pour comprendre l\'exécution.',
    ],
    pitfalls: [
      'MCP = outils/contexte ; A2A = agent ↔ agent. Ne pas confondre.',
      'Un framework ne dispense pas du cadrage, des tests et des garde-fous.',
    ],
  },
}

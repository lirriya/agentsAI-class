import fs from 'fs';
const base = JSON.parse(fs.readFileSync('src/data/baseQuestions.json','utf8'));
const extras = [
  {
    id: 'e1', num: 91, module: 1, moduleTitle: \"FONDEMENTS, IA AGENTIQUE ET GARDE-FOUS EN ENTREPRISE\",
    question: \"Quel énoncé résume le mieux la différence entre un assistant IA et un agent IA ?\",
    options: [
      \"L'assistant se limite à des suggestions et nécessite le guidage humain ; l'agent exécute directement les tâches et orchestre les processus métier.\",
      \"L'assistant agit directement dans le CRM sans validation ; l'agent se contente de répondre à des FAQ.\",
      \"L'assistant est toujours multi-agents ; l'agent est toujours mono-agent.\",
      \"L'assistant utilise un LLM, tandis que l'agent repose exclusivement sur des arbres de décision des années 1950.\"
    ],
    correctIndex: 0,
    explanation: \"Slides 8 & 14 : L'assistant se limite à des suggestions et nécessite le guidage humain, tandis que l'agent exécute directement les tâches et orchestre les processus.\",
    slideRef: \"8 & 14\", isExtra: true
  },
  {
    id: 'e2', num: 92, module: 1, moduleTitle: \"FONDEMENTS, IA AGENTIQUE ET GARDE-FOUS EN ENTREPRISE\",
    question: \"Dans la pyramide « 7 Layers of AI », quelle couche correspond à « agit, planifie et exécute » et n'est pas encore atteinte à la couche suivante ?\",
    options: [
      \"Couche 6 : Agentic AI (agit, planifie, exécute) ; Couche 7 : AGI (not here yet).\",
      \"Couche 5 : Generative AI (agit, planifie, exécute) ; Couche 6 : AGI (not here yet).\",
      \"Couche 4 : Deep Learning (agit, planifie, exécute) ; Couche 5 : Agentic AI (not here yet).\",
      \"Couche 6 : AGI (agit, planifie, exécute) ; Couche 7 : Generative AI (not here yet).\"
    ],
    correctIndex: 0,
    explanation: \"Slide 3 : Layer 5 Generative AI (creates, not analyzes), Layer 6 Agentic AI (acts, plans, executes), Layer 7 AGI (not here yet).\",
    slideRef: \"3\", isExtra: true
  },
  {
    id: 'e3', num: 93, module: 1, moduleTitle: \"FONDEMENTS, IA AGENTIQUE ET GARDE-FOUS EN ENTREPRISE\",
    question: \"Selon le cours (Wavestone, 2025), quelle est la bonne succession d'ères menant à l'IA agentique et quels cadres sont cités dès la conception ?\",
    options: [
      \"IA prédictive -> IA générative -> IA agentique ; cadres : CNIL, ANSSI, AI Act.\",
      \"IA symbolique -> IA quantique -> IA agentique ; cadres : ISO 27001, PCI-DSS, HIPAA.\",
      \"Machine Learning -> Big Data -> IA agentique ; cadres : IEEE, W3C, NIST.\",
      \"IA réactive -> IA cognitive -> IA générale ; cadres : RGPD, DMA, DSA.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 6 : Succession IA prédictive -> IA générative -> IA agentique (Wavestone, 2025) ; conformité dès la conception : CNIL, ANSSI, AI Act.\",
    slideRef: \"6\", isExtra: true
  },
  {
    id: 'e4', num: 94, module: 1, moduleTitle: \"FONDEMENTS, IA AGENTIQUE ET GARDE-FOUS EN ENTREPRISE\",
    question: \"À propos du 1er garde-fou (« Périmètre étroit »), quelle règle le cours donne-t-il avant de lancer un agent ?\",
    options: [
      \"Si on ne peut pas écrire le périmètre en cinq lignes, c'est qu'on ne sait pas encore ce qu'on veut : on ne lance pas (la frontière doit tenir sur une page).\",
      \"Il faut d'abord déployer un agent généraliste qui « fait tout », puis restreindre son périmètre en production.\",
      \"Un agent doit toujours pouvoir envoyer des emails au nom de l'entreprise sans relecture pour prouver son autonomie.\",
      \"Si le périmètre ne tient pas sur une présentation de 20 diapositives, le projet est sous-dimensionné.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 23 : « Si on ne peut pas écrire le périmètre en cinq lignes, c'est qu'on ne sait pas encore ce qu'on veut. On ne lance pas. »\",
    slideRef: \"23\", isExtra: true
  },
  {
    id: 'e5', num: 95, module: 1, moduleTitle: \"FONDEMENTS, IA AGENTIQUE ET GARDE-FOUS EN ENTREPRISE\",
    question: \"Les cinq garde-fous présentés dans le cours (périmètre, sources traçables, évaluation, humain dans la boucle, journalisation) suffisent-ils à remplacer le DPO ou la direction juridique ?\",
    options: [
      \"Non. Le cours précise explicitement : « Ces cinq garde-fous ne remplacent pas votre DPO ou votre direction juridique. »\",
      \"Oui, la journalisation remplace entièrement le rôle du DPO.\",
      \"Oui, dès lors qu'un kill switch est en place.\",
      \"Oui, mais uniquement pour les agents de niveau 1 (assistant conversationnel).\"
    ],
    correctIndex: 0,
    explanation: \"Slide 28 : « Ces cinq garde-fous ne remplacent pas votre DPO ou votre direction juridique. »\",
    slideRef: \"28\", isExtra: true
  },
  {
    id: 'e6', num: 96, module: 2, moduleTitle: \"SYSTÈMES MULTI-AGENTS (SMA), PROPRIÉTÉS ET COMPARAISONS\",
    question: \"Dans un système ouvert type marketplace (ex. eBay/Amazon), quel rôle jouent l'annuaire (Pages Jaunes) et l'entremetteur (Broker) ?\",
    options: [
      \"Les agents s'inscrivent dans l'annuaire pour déclarer leurs services ; l'entremetteur les associe dynamiquement aux acheteurs avant négociation/appels d'offres.\",
      \"Ils centralisent toutes les transactions sur un serveur COBOL unique.\",
      \"Ils bloquent l'entrée de tout nouvel agent vendeur sans validation manuelle sous 48h.\",
      \"Ils imposent un prix fixe unique pour empêcher toute négociation.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 42 : Dans un système ouvert, l'agent s'inscrit dans l'annuaire (Pages Jaunes) et l'entremetteur (Broker) l'associe aux acheteurs.\",
    slideRef: \"42\", isExtra: true
  },
  {
    id: 'e7', num: 97, module: 3, moduleTitle: \"ARCHITECTURES FORMELLES, ALGORITHMES ET TYPOLOGIE\",
    question: \"Quelle est la différence de signature entre un agent purement réactif et un agent général (capable de tenir compte d'une séquence d'états) ?\",
    options: [
      \"Agent purement réactif : Realiser : E -> A ; Agent général : Realiser : E* -> A.\",
      \"Agent purement réactif : Realiser : E* -> A ; Agent général : Realiser : E -> A.\",
      \"Les deux ont la même signature Realiser : E -> A.\",
      \"Agent purement réactif : Realiser : A -> E ; Agent général : Realiser : P -> W.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 50 : Agent purement réactif : Realiser : E -> A (état courant) ; Agent général : Realiser : E* -> A (séquence d'états).\",
    slideRef: \"50\", isExtra: true
  },
  {
    id: 'e8', num: 98, module: 3, moduleTitle: \"ARCHITECTURES FORMELLES, ALGORITHMES ET TYPOLOGIE\",
    question: \"Dans l'architecture BDI (fonction AGIR de Kinny), quel est l'ordre correct des opérations à chaque cycle ?\",
    options: [
      \"Réviser les croyances (B) -> Déterminer de nouveaux buts (D) -> Sélectionner les buts à tenter (I) -> Renvoyer ACTION(UNPLAN(I)).\",
      \"Sélectionner les buts (I) -> Déterminer nouveaux buts (D) -> Réviser les croyances (B) -> Renvoyer action.\",
      \"Déterminer de nouveaux buts (D) -> Renvoyer null -> Réviser les croyances (B).\",
      \"Renvoyer action -> Réviser les croyances (B) -> Supprimer les désirs (D) -> Réinitialiser I.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 60 : Réviser croyances (B) -> Déterminer nouveaux buts (D) -> Sélectionner buts à tenter (I) -> Renvoyer ACTION(UNPLAN(I)).\",
    slideRef: \"60\", isExtra: true
  },
  {
    id: 'e9', num: 99, module: 4, moduleTitle: \"SMA AVANCÉ — ARCHITECTURE DISTRIBUÉE, TRANSPORT ET CONCURRENCE\",
    question: \"Concernant la concurrence dans un SMA, quelle affirmation correspond aux « 3 points clés à retenir » du cours ?\",
    options: [
      \"L'asynchronisme protège l'émetteur (envoi instantané sans attendre la réponse) ; la boucle d'événements protège le récepteur (traitement sériel à son rythme) ; le danger est le blocage.\",
      \"L'asynchronisme protège le récepteur ; la boucle d'événements protège l'émetteur ; aucun danger de blocage.\",
      \"L'asynchronisme oblige l'émetteur à attendre ; la boucle d'événements parallélise l'écriture des variables locales.\",
      \"La boîte aux lettres protège l'émetteur et le récepteur, donc le blocage est impossible.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 73 : 1) L'asynchronisme protège l'émetteur ; 2) La boucle d'événements protège le récepteur ; 3) Le danger est le blocage.\",
    slideRef: \"73\", isExtra: true
  },
  {
    id: 'e10', num: 100, module: 4, moduleTitle: \"SMA AVANCÉ — ARCHITECTURE DISTRIBUÉE, TRANSPORT ET CONCURRENCE\",
    question: \"Quelles sont les propriétés techniques correctes de la boîte aux lettres (Mailbox) d'un agent dans un SMA ?\",
    options: [
      \"Découplage temporel (asynchronisme) et file d'attente de type FIFO (First In, First Out), souvent thread-safe.\",
      \"Fonctionnement LIFO et destruction des messages non lus après 10 ms.\",
      \"Elle impose à l'émetteur de bloquer son exécution jusqu'à réception d'un accusé de lecture.\",
      \"Elle est partagée en écriture libre sans contrôle entre tous les agents.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 69 : Découplage temporel (asynchronisme), file d'attente de type FIFO, souvent thread-safe.\",
    slideRef: \"69\", isExtra: true
  },
  {
    id: 'e11', num: 101, module: 5, moduleTitle: \"DÉPLOIEMENT EN ENTREPRISE — MÉTHODE EN 7 ÉTAPES\",
    question: \"Quelle est la « règle d'or » 2026 pour choisir entre RAG et fine-tuning ?\",
    options: [
      \"Commencer par le RAG (connaissance factuelle évolutive, mise à jour par réindexation) ; n'envisager le fine-tuning que pour un manque précis (style/format spécifique ou transfert de compétence vers un petit modèle).\",
      \"Toujours commencer par le fine-tuning complet d'un grand modèle avant d'envisager le RAG.\",
      \"Réentraîner le modèle chaque nuit dès qu'un contrat PDF est modifié.\",
      \"Ne jamais combiner RAG et fine-tuning dans une même architecture hybride.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 89 : Règle d'or 2026 : commencer par le RAG (simple réindexation) ; n'envisager le fine-tuning que pour un manque précis (style/format ou petit modèle).\",
    slideRef: \"89\", isExtra: true
  },
  {
    id: 'e12', num: 102, module: 5, moduleTitle: \"DÉPLOIEMENT EN ENTREPRISE — MÉTHODE EN 7 ÉTAPES\",
    question: \"Lors du déploiement (Étape 6), quel dispositif de sécurité critique faut-il prévoir dès le départ pour couper un agent en cas de dérive ?\",
    options: [
      \"Un kill switch permettant de couper l'agent en 30 secondes (avec staging, secret manager et observability stack).\",
      \"Une demande écrite envoyée par courrier postal au fournisseur du LLM avec un préavis de 30 jours.\",
      \"Le stockage des clés API en clair dans le code source front-end.\",
      \"La suppression de l'environnement de staging pour tester directement en production.\"
    ],
    correctIndex: 0,
    explanation: \"Slide 91 : Prévoir dès le départ staging, secret manager, observability stack et un kill switch pour couper l'agent en 30 secondes.\",
    slideRef: \"91\", isExtra: true
  }
];
const all = [...base, ...extras];
fs.writeFileSync('src/data/questions.json', JSON.stringify(all, null, 2), 'utf8');
console.log('total', all.length, 'extras', extras.length);

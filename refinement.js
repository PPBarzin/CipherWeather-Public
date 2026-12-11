export const components = ['signatures', 'consensus', 'applications', 'recovery', 'programme'];
export const crisisOrder = ['advisory', 'documented', 'conditional', 'undetermined', 'unassessed'];

export const refinement = {
  significant: ['Dernière évolution retenue', 'Latest development reviewed'],
  compareNetworks: ['Comparer les chantiers', 'Compare workstreams'],
  compareNote: ['Chaque état concerne le chantier nommé. Une case vide de veille indique un chantier non documenté dans ce bulletin.', 'Each status applies to the named workstream. An undocumented cell means this bulletin does not cover a workstream in that area.'],
  undocumented: ['Non documenté ici', 'Undocumented here'],
  situationNow: ['Situation actuelle', 'Current situation'],
  protectionStage: ['Avancement', 'Progress'],
  signatures: ['Signatures des transactions', 'Transaction signatures'],
  consensus: ['Règles et signatures du consensus', 'Consensus rules and signatures'],
  applicationsLayer: ['Applications et preuves', 'Applications and proofs'],
  recovery: ['Récupération des fonds', 'Funds recovery'],
  programme: ['Programme transversal', 'Cross-cutting programme'],
  layer: ['Couche', 'Layer'],
  scopeWork: ['Périmètre du chantier', 'Workstream scope'],
  allScopes: ['Toutes les couches', 'All layers'],
  expertReferences: ['Dossiers techniques par chantier', 'Technical files by workstream'],
  proofScenario: ['Scénario évalué', 'Scenario assessed'],
  proofDefinition: ['Ce que signifie ce niveau', 'What this level means'],
  technicalLimits: ['Paramètres et limites', 'Parameters and limitations'],
  from: ['Point de départ', 'Starting point'],
  wizardTitle: ['Faire le point sur mes cryptos', 'Check my crypto exposure'],
  wizardIntro: ['Quatre étapes. Tes réponses restent dans cette page jusqu’à sa fermeture ou son actualisation.', 'Four steps. Your answers stay on this page until you close or reload it.'],
  assetQuestion: ['Quelles cryptomonnaies possèdes-tu ?', 'Which cryptocurrencies do you hold?'],
  storageQuestion: ['Où les conserves-tu ?', 'Where do you keep them?'],
  serviceQuestion: ['Utilises-tu un service d’échange, de prêt ou de placement ?', 'Do you use any exchange, lending or investment services?'],
  wizardResult: ['Voici ton exposition', 'Your exposure'],
  pickAsset: ['Sélectionne les noms que tu reconnais. Tu peux aussi signaler un actif dont tu ignores le nom.', 'Select the names you recognise. You can also flag an asset you cannot identify.'],
  pickStorage: ['Choisis les situations qui te correspondent, même si tu utilises plusieurs façons de conserver tes cryptos.', 'Choose every situation that applies, including multiple ways of storing your crypto.'],
  pickService: ['Sélectionne les services que tu reconnais ou indique ta situation ci-dessous.', 'Select the services you recognise or indicate your situation below.'],
  unsure: ['Je ne sais pas', 'I don’t know'],
  noneUsed: ['Aucun de ces services', 'None of these services'],
  otherService: ['Un autre service', 'Another service'],
  ownWallet: ['Dans mon propre portefeuille', 'In my own wallet'],
  custodian: ['Sur une plateforme qui conserve mes cryptos', 'On a platform that holds my crypto'],
  hardware: ['Sur un appareil que je possède', 'On a device I own'],
  next: ['Continuer', 'Continue'],
  back: ['Retour', 'Back'],
  restart: ['Recommencer', 'Start again'],
  missing: ['À préciser pour affiner le résultat', 'What would make this more precise'],
  missingAsset: ['Le nom de l’actif tel qu’il apparaît dans ton application.', 'The asset name as shown in your app.'],
  missingRoute: ['Le réseau indiqué dans ton application et la forme de l’actif. Un même nom peut correspondre à un actif sur plusieurs réseaux.', 'The network displayed in your app and the asset form. The same name can refer to an asset on several networks.'],
  missingCustody: ['Qui contrôle les clés et, si une plateforme conserve les fonds, le nom de celle-ci et ses consignes officielles.', 'Who controls the keys and, if a platform holds the funds, its name and official guidance.'],
  missingService: ['Le nom du service, le réseau utilisé et, si disponible, le produit ou la version.', 'The service name, network and, if available, the product or version.'],
  watchCustody: ['Si une plateforme détient tes cryptos, consulte ses avis officiels pour savoir si elle prévoit une mise à jour ou une opération.', 'If a platform holds your crypto, check its official notices for any planned update or action.'],
  conditionalNative: ['Si tu détiens cet actif sur son réseau d’origine', 'If you hold this asset on its original network'],
  identificationOnly: ['Nom repéré. Pour appliquer un avis, vérifie le réseau et la forme de l’actif dans ton application.', 'Name identified. Check the network and asset form in your app before applying any notice.'],
  refineDirect: ['Préciser le réseau et les services', 'Specify networks and services'],
  noIdentified: ['Les informations sélectionnées ne permettent pas d’associer un actif ou un service à une fiche.', 'The selected information cannot be matched to an asset or service briefing.'],
  appCrisis: ['Lien avec la crise cryptographique', 'Connection to the cryptographic developments'],
  appResponse: ['Réponse des développeurs', 'Developer response'],
  appResponseUnknown: ['Réponse à ce scénario non documentée dans les sources examinées.', 'The reviewed sources do not document a response to this scenario.'],
  appUnassessedResponse: ['Évaluation ciblée à faire avant d’attribuer une réponse à ce scénario.', 'A focused assessment is needed before attributing a response to this scenario.'],
  appUnassessedCopy: ['Aucun scénario lié aux découvertes actuelles n’est évalué dans cette fiche.', 'This entry has no assessment of a scenario linked to the current developments.'],
  appUnassessedAction: ['Action liée à la crise indéterminée pour cette application.', 'Any action related to these developments remains undetermined for this application.'],
  advisory: ['Application citée dans un avis', 'Application named in an advisory'],
  documented: ['Dépendance documentée sur un périmètre', 'Dependency documented for a specific scope'],
  conditional: ['Lien conditionnel', 'Conditional connection'],
  undetermined: ['Lien indéterminé', 'Connection undetermined'],
  unassessed: ['Non évaluée pour la crise', 'Unassessed for these developments'],
  appReview: ['Périmètre examiné', 'Reviewed scope'],
  appPending: ['Applications non évaluées pour la crise', 'Applications not assessed for these developments'],
  appMechanism: ['Mécanisme examiné', 'Mechanism reviewed'],
  appSources: ['Documentation de référence', 'Reference documentation'],
  appLinkUnknown: ['L’examen du produit n’a pas établi de dépendance à BN254.', 'The reviewed product sources did not establish a BN254 dependency.'],
  lessonProgress: ['Parcours', 'Learning path'],
  lessonOrder: ['Plan du parcours', 'Path outline'],
  previousLesson: ['Leçon précédente', 'Previous lesson'],
  nextLesson: ['Leçon suivante', 'Next lesson'],
  finishLesson: ['Revenir au bulletin', 'Return to the briefing'],
  publicLearning: ['Suis un paiement, puis découvre ce qui pourrait changer sa protection.', 'Follow a payment, then see what could change the way it is protected.'],
  advancedLearning: ['Suis les dépendances d’un paiement du portefeuille aux applications.', 'Trace payment dependencies from the wallet to applications.'],
  expertLearning: ['Relie les primitives, les hypothèses et les sources techniques.', 'Connect primitives, assumptions and technical sources.'],
  timelineInfo: ['La date utilisée pour placer chaque événement figure sur l’axe.', 'The axis shows the date used to place each event.'],
  brandAssets: ['Crédits des logos et ressources', 'Logo and asset credits']
};

Object.assign(refinement, {
  holding: ['Que faire pour tes actifs ?', 'What should you do for your assets?'],
  checked: ['Dernière vérification des données', 'Last data verification'],
  significant: ['Dernière évolution significative', 'Latest significant development'],
  dataUnavailable: ['Données indisponibles. L’instantané n’a pas pu être chargé. Actualise la page pour réessayer.', 'Data unavailable. The snapshot could not be loaded. Refresh the page to try again.'],
  threat: ['Menace étudiée', 'Threat in scope'],
  threatAi: ['Découvertes assistées par IA', 'AI-assisted findings'],
  threatQuantum: ['Informatique quantique', 'Quantum computing'],
  threatBoth: ['IA et quantique', 'AI and quantum'],
  threatClassical: ['Cryptanalyse classique', 'Classical cryptanalysis'],
  threatUndetermined: ['Lien IA/quantique indéterminé', 'AI/quantum link undetermined'],
  workChange: ['Dernière évolution documentée', 'Last documented development'],
  matrixNote: ['Les stades concernent chaque chantier et son périmètre. Les dates correspondent aux sources retenues dans cet instantané.', 'Stages apply to each workstream and its scope. Dates reflect the sources selected in this snapshot.'],
  matrixUndocumented: ['Non documenté', 'Undocumented'],
  matrixNotEvaluated: ['Non évalué', 'Not evaluated'],
  matrixNotApplicable: ['Non applicable', 'Not applicable'],
  matrixUnknownStages: ['Stade non documenté', 'Stage undocumented'],
  coverageLegend: ['Non documenté : aucune source retenue pour cette case. Non évalué : périmètre hors de cette revue. Non applicable : le périmètre est explicitement exclu.', 'Undocumented: no source selected for this cell. Not evaluated: outside the review scope. Not applicable: explicitly outside the scope of the item.'],
  pastMilestone: ['Jalon atteint', 'Milestone reached'],
  workSource: ['Source de l’évolution', 'Source of the development'],
  storageQuestion: ['Qui protège les clés de tes cryptos ?', 'Who protects the keys to your crypto?'],
  pickStorage: ['Choisis les situations qui te correspondent. Un portefeuille matériel protège les clés privées qui autorisent les transactions. Les cryptos restent inscrites sur leur blockchain.', 'Choose every situation that applies. A hardware wallet protects the private keys used to authorise transactions. The crypto remains recorded on its blockchain.'],
  ownWallet: ['Je gère mes clés dans un portefeuille logiciel', 'I manage my keys in a software wallet'],
  custodian: ['Une plateforme gère mes clés pour moi', 'A platform manages the keys for me'],
  hardware: ['Un portefeuille matériel protège mes clés', 'A hardware wallet protects my keys'],
  appliesToYou: ['Ce qui te concerne', 'What applies to you'],
  remainsUnknown: ['Ce qui reste indéterminé', 'What is still unknown'],
  potentialAction: ['Mesures à envisager', 'Steps to consider'],
  knownService: ['Service que tu as déclaré', 'Service you selected'],
  exposuresCase: ['Scénario à confirmer', 'Scenario to confirm'],
  unknownRouteTitle: ['Réseau et forme de l’actif à confirmer', 'Network and form of the asset to confirm'],
  conditionalSteps: ['Les gestes associés à un actif supposent d’avoir vérifié le réseau et la forme de cet actif.', 'Asset-specific steps depend on confirming the network and the form in which you hold the asset.']
});

export const isomysContent = {
  fr: {
    menu: 'À propos d’Isomys',
    title: 'Isomys — Comprendre avant d’agir',
    intro: [
      'Isomys est un projet entrepreneurial en cours de construction, à la convergence de l’ingénierie industrielle, des technologies opérationnelles, de l’intelligence artificielle et de la cybersécurité.',
      'Notre ambition est de comprendre les technologies émergentes, d’évaluer leurs implications et de les transformer en solutions concrètes et maîtrisées.',
      'Isomys n’a pas encore officiellement lancé ses activités.'
    ],
    why: 'Pourquoi CipherWeather ?',
    mission: [
      'Face aux récentes annonces concernant la cryptographie, l’intelligence artificielle et le calcul quantique, nous avons constaté une difficulté croissante à distinguer les faits scientifiques des hypothèses et des discours alarmistes.',
      'Nous avons estimé qu’il était important de contribuer à la compréhension de cette situation, sans attendre le lancement officiel d’Isomys.',
      'CipherWeather est donc une initiative gratuite, publique et temporaire, destinée à rendre cette crise compréhensible par tous.',
      'Notre objectif n’est pas de prédire l’avenir, de rassurer à tout prix ou de susciter la peur, mais de permettre à chacun de comprendre les faits et de prendre des décisions éclairées.'
    ],
    belief: 'Parce que comprendre ne devrait pas être un privilège réservé aux experts.'
  },
  en: {
    menu: 'About Isomys',
    title: 'Isomys — Understand before acting',
    intro: [
      'Isomys is an entrepreneurial project in development at the intersection of industrial engineering, operational technology, artificial intelligence and cybersecurity.',
      'Our ambition is to understand emerging technologies, assess their implications and turn them into practical solutions whose risks we can manage.',
      'Isomys has yet to launch its activities officially.'
    ],
    why: 'Why CipherWeather?',
    mission: [
      'Following recent announcements about cryptography, artificial intelligence and quantum computing, we found it increasingly difficult to distinguish scientific facts from hypotheses and alarmist claims.',
      'We felt it was important to help people understand what was happening without waiting for Isomys to launch officially.',
      'CipherWeather is a free, public and temporary initiative that aims to make this crisis understandable to everyone.',
      'We aim to help everyone understand the facts and make informed decisions, without predicting the future, offering reassurance at any cost or stirring fear.'
    ],
    belief: 'Because understanding should be within everyone’s reach.'
  }
};

Object.assign(refinement, {
  watchScopeLabel: ['Périmètre', 'Scope'],
  watchImplementation: ['Implémentation', 'Implementation'],
  watchUndetermined: ['Nature indéterminée', 'Undetermined type'],
  watchClaim: ['Affirmation examinée', 'Claim examined'],
  watchWithdrawn: ['Événement retiré · Voir le retrait', 'Event withdrawn · Read the withdrawal'],
  watchCorrected: ['Événement corrigé · Voir la correction', 'Event corrected · Read the correction'],
  watchSeverityunknown: ['Indéterminée', 'Undetermined'],
  watchSeveritylow: ['Faible', 'Low'],
  watchSeveritymedium: ['Moyenne', 'Medium'],
  watchSeverityhigh: ['Élevée', 'High'],
  watchSeveritycritical: ['Critique', 'Critical']
});

Object.assign(refinement, {
  beta: ['Bêta publique', 'Public beta'],
  manualPublication: ['Instantané daté à mise à jour contrôlée.', 'Dated snapshot with controlled updates.'],
  watchLastSuccess: ['Dernière vérification effective', 'Last completed verification'],
  watchScope: ['Cinq sources vérifiées', 'Five sources checked'],
  watchStale: ['Instantané périmé. Dernier état vérifié affiché. Seuil de fraîcheur', 'Snapshot stale. Showing the last verified state. Freshness threshold'],
  watchCurrent: ['Instantané dans le seuil de fraîcheur', 'Snapshot within the freshness threshold'],
  coverageLimit: ['Ce contrôle couvre cinq sources fixes. Les autres sources et applications peuvent avoir évolué depuis leur vérification.', 'This check covers five fixed sources. Other sources and applications may have changed since they were reviewed.']
});

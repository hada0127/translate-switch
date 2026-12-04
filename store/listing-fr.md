# Translate Switch - Interrupteur de traduction — fiche Chrome Web Store (français)

## Summary (≤132 chars)
Traduit uniquement la langue choisie, en local, via le traducteur de Chrome. ⌘K / Ctrl+K pour activer ; survolez pour l'original.

## Description
Translate Switch remplace uniquement les phrases en langue étrangère d'une page par votre langue et laisse tout le reste intact. La page n'est ni rechargée ni reconstruite : vous pouvez utiliser le traducteur intégré de Chrome sur l'appareil ou un moteur CLI Claude ou Codex facultatif.

Appuyez sur ⌘K (Mac) / Ctrl+K (Windows) pour activer ou désactiver la traduction de la page que vous lisez. Une fois l'interrupteur présent sur une page, inutile de cliquer sur l'icône de la barre d'outils.

Fonctionnalités
- Le raccourci ⌘K (Mac) / Ctrl+K (Windows) active ou désactive la traduction instantanément, quelle que soit la disposition du clavier.
- (moteur intégré) Traduction sur l'appareil (API Translator intégrée à Chrome). Aucun contenu de page n'est envoyé à un serveur.
- Avec le moteur CLI Claude ou Codex, le texte des pages à traduire est envoyé à Anthropic ou OpenAI via la CLI installée sur cet ordinateur, selon les conditions du fournisseur. Sa conservation et son utilisation suivent les conditions et la politique de confidentialité de ce fournisseur.
- Le texte traduit est mis en évidence par un fond clair et un soulignement en pointillés ; survolez-le pour voir l'original et la langue détectée.
- Langue source : détection automatique ou langue fixe. Langue cible : l'une des 39 langues prises en charge par Chrome (par défaut, la langue de votre navigateur).
- Activation site par site, ou autorisation unique pour tous les sites. La traduction automatique à l'ouverture d'une page ne s'applique qu'aux sites pour lesquels vous l'avez configurée ; sur un nouveau site, l'interrupteur s'affiche et vous l'activez avec ⌘K / Ctrl+K ou d'un clic sur l'interrupteur.
- Bouton interrupteur déplaçable et masquable ; couleur de surlignage personnalisable.
- Interface disponible en 40 langues.

Première utilisation (moteur intégré)
1. Cliquez sur l'icône et téléchargez une fois le modèle de traduction (« Télécharger le modèle » ; une fois par paire de langues, partagé dans tout Chrome).
2. Cliquez sur « Activer » (ou appuyez sur ⌘K / Ctrl+K) pour traduire la page actuelle. Autorisez l'accès au site si vous voulez que l'interrupteur s'affiche automatiquement lors de votre prochaine visite.
3. Sur chaque nouveau site, Chrome exige un clic dans la page avant la première traduction ; appuyez sur l'interrupteur lorsqu'il indique « Cliquez pour traduire ».

Configuration CLI facultative (Mac et Windows)
Installez votre propre CLI Claude Code ou Codex, connectez-vous, puis sélectionnez-la dans les options. Autorisez la permission facultative nativeMessaging, puis téléchargez et exécutez le programme d’installation de l’hôte indiqué. L’extension ne distribue pas de CLI et ne demande pas de clé API. Revenir au moteur intégré supprime la permission. Pour désinstaller l’hôte, exécutez le programme d’installation Mac avec --uninstall ou Windows avec -Uninstall.
Vérifié avec Claude Code 2.1.336 et Codex CLI 0.172.0. D’autres versions peuvent se comporter différemment ; après un changement de version, vérifiez à nouveau le fonctionnement et l’isolation. Les journaux de l’hôte contiennent uniquement l’heure, le moteur, le code de sortie et un type d’erreur fixe, sans sortie CLI.

Autorisations
- storage : enregistre vos paramètres.
- activeTab, scripting : ajoute l'interrupteur à l'onglet dans lequel vous avez cliqué sur l'icône.
- Accès facultatif aux sites : uniquement pour les sites que vous autorisez explicitement, afin que l'interrupteur s'affiche automatiquement la prochaine fois.
- nativeMessaging facultative : demandée uniquement lors du choix d’un moteur CLI, pour communiquer avec l’hôte local installé.

Nécessite Chrome 138 ou version ultérieure. La qualité de traduction dépend du moteur sélectionné.

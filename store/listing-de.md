# Translate Switch - Übersetzungsschalter — Chrome Web Store-Eintrag (Deutsch)

## Summary (≤132 chars)
Übersetzt nur die gewählte Sprache mit Chromes On-Device-Übersetzer. ⌘K / Ctrl+K schaltet um; Maus darüber zeigt das Original.

## Description
Translate Switch ersetzt auf einer Seite nur die fremdsprachigen Sätze durch Ihre Sprache und lässt alles andere unverändert. Die Seite wird weder neu geladen noch neu aufgebaut: Sie können Chromes integrierten Übersetzer auf dem Gerät oder optional eine Claude- oder Codex-CLI-Engine verwenden.

Drücken Sie ⌘K (Mac) / Ctrl+K (Windows), um die Übersetzung der gerade geöffneten Seite ein- oder auszuschalten. Sobald der Schalter auf einer Seite sitzt, müssen Sie nicht mehr auf das Symbol in der Symbolleiste klicken.

Funktionen
- Tastenkürzel ⌘K (Mac) / Ctrl+K (Windows) schaltet die Übersetzung sofort ein und aus – mit jedem Tastaturlayout.
- (integrierte Engine) Übersetzung auf dem Gerät (Chromes integrierte Translator API). Es werden keine Seiteninhalte an einen Server gesendet.
- Bei der Claude- oder Codex-CLI-Engine wird der Text der zu übersetzenden Seiten über die auf diesem Computer installierte CLI an Anthropic oder OpenAI gesendet. Es gelten die Bedingungen des Anbieters. Speicherung und Nutzung richten sich nach dessen Bedingungen und Datenschutzerklärung.
- Übersetzter Text wird mit hellem Hintergrund und gepunkteter Unterstreichung markiert; fahren Sie mit der Maus darüber, um das Original samt erkannter Sprache zu sehen.
- Ausgangssprache: automatische Erkennung oder eine feste Sprache. Zielsprache: jede der 39 von Chrome unterstützten Sprachen (standardmäßig Ihre Browsersprache).
- Pro Website einschalten oder einmal alle Websites erlauben. Die automatische Übersetzung beim Öffnen einer Seite gilt nur für Websites, für die Sie sie eingestellt haben; auf einer neuen Website erscheint der Schalter, und Sie schalten mit ⌘K / Ctrl+K oder über den Schalter ein.
- Verschiebbarer, ausblendbarer Schalter; Markierungsfarbe einstellbar.
- Oberfläche in 40 Sprachen.

Erste Schritte (integrierte Engine)
1. Klicken Sie auf das Symbol und laden Sie das Übersetzungsmodell einmalig herunter („Modell herunterladen“; einmal pro Sprachpaar, in ganz Chrome gemeinsam genutzt).
2. Klicken Sie auf „Einschalten“ (oder drücken Sie ⌘K / Ctrl+K), um die aktuelle Seite zu übersetzen. Erlauben Sie den Websitezugriff, wenn der Schalter beim nächsten Besuch automatisch erscheinen soll.
3. Auf jeder neuen Website verlangt Chrome vor der ersten Übersetzung einen Klick in die Seite; drücken Sie den Schalter, wenn er „Zum Übersetzen klicken“ anzeigt.

Optionale CLI-Einrichtung (Mac und Windows)
Installieren Sie Ihre eigene Claude Code oder Codex CLI, melden Sie sich an und wählen Sie sie in den Optionen aus. Erlauben Sie die optionale Berechtigung nativeMessaging und laden Sie das dort angezeigte Host-Installationsprogramm herunter und führen Sie es aus. Die Erweiterung verteilt keine CLI und verlangt keinen API-Schlüssel. Bei der Rückkehr zur integrierten Engine wird die Berechtigung entfernt. Zum Deinstallieren des Hosts führen Sie das Mac-Installationsprogramm mit --uninstall oder das Windows-Installationsprogramm mit -Uninstall aus.
Geprüft mit Claude Code 2.1.336 und Codex CLI 0.172.0. Andere Versionen können sich anders verhalten; prüfen Sie nach Versionswechseln Funktion und Isolation erneut. Host-Protokolle enthalten nur Zeit, Engine, Exitcode und eine feste Fehlerart, keine CLI-Ausgabe.

Berechtigungen
- storage: speichert Ihre Einstellungen.
- activeTab, scripting: fügt den Schalter in den Tab ein, in dem Sie auf das Symbol geklickt haben.
- Optionaler Websitezugriff: nur für Websites, die Sie ausdrücklich erlauben, damit der Schalter beim nächsten Mal automatisch erscheint.
- Optionales nativeMessaging: wird nur bei Auswahl einer CLI-Engine angefordert, um mit dem installierten lokalen Host zu kommunizieren.

Erfordert Chrome 138 oder neuer. Die Übersetzungsqualität hängt von der ausgewählten Engine ab.

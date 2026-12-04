# Translate Switch — Chrome Web Store listing (English)

## Summary (≤132 chars)
Translates only the language you pick with Chrome's on-device translator. ⌘K / Ctrl+K to toggle; hover to see the original.

## Description
Translate Switch replaces only the foreign-language sentences on a page with your language and leaves everything else untouched. It does not reload or re-render the page; you can use Chrome's built-in, on-device translator or an optional Claude or Codex CLI engine.

Press ⌘K (Mac) / Ctrl+K (Windows) to turn translation on or off for the page you are reading. Once the switch is on a page, there is no need to click the toolbar icon.

Features
- Shortcut ⌘K (Mac) / Ctrl+K (Windows) toggles translation instantly; works with any keyboard layout.
- With the built-in engine, translation runs on this computer and page content never leaves it.
- With the Claude or Codex CLI engine, the text of pages you translate is sent to Anthropic or OpenAI through the CLI installed on this computer, under that provider's terms. Provider retention and use follow that provider's terms and privacy policy.
- Translated text is highlighted with a light background and dotted underline; hover to see the original with its detected language.
- Source language: automatic detection or a fixed language. Target: any of the 39 languages Chrome supports (defaults to your browser language).
- Turn it on per site, or allow all sites once. Automatic translation on page open applies only to sites you set it for; on a new site the switch attaches and you turn it on with ⌘K / Ctrl+K or the switch.
- Movable, hideable switch button; configurable highlight color.
- UI available in 40 languages.

First use (built-in engine)
1. Click the icon and download the translation model once (per language pair; shared across Chrome).
2. Click "Turn on" (or press ⌘K / Ctrl+K) to translate the current page. Allow site access if you want it to attach automatically on your next visit.
3. On each new site Chrome requires one click inside the page before the first translation; press the switch when it says "Click to translate".

Optional CLI setup (Mac and Windows)
Install and log in to your own Claude Code or Codex CLI, then select it in Options. Allow the optional nativeMessaging permission and download and run the host installer shown there. The extension does not distribute a CLI or require an API key. Return to the built-in engine to remove the permission. To uninstall the host, run the Mac installer with --uninstall or the Windows installer with -Uninstall.
Verified with Claude Code 2.1.336 and Codex CLI 0.172.0. Other versions may behave differently; users must recheck operation and isolation after changing versions. Host logs record only time, engine, exit code and a fixed error kind, without CLI output.

Permissions
- storage: saves your settings.
- activeTab, scripting: attaches the switch to the tab where you clicked the icon.
- Optional site access: only for sites you explicitly allow, so the switch can attach automatically next time.
- Optional nativeMessaging: requested only when selecting a CLI engine, to communicate with the installed local host.

Requires Chrome 138 or later. Translation quality depends on the selected engine.

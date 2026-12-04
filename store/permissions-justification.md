# 권한 사유 (대시보드 「개인정보 보호 관행」 탭에 붙여 넣을 내용)

## 단일 목적 설명
Translates the foreign-language text on web pages the user chooses, using Chrome's built-in on-device translator or an optional Claude or Codex CLI engine, and shows the original on hover.

## storage
Stores the user's settings: which sites are enabled, source/target languages, auto-translate, shortcut, switch position and highlight color. These settings use chrome.storage.sync. Engine selection uses chrome.storage.local so it does not follow the user to a PC without that CLI.

## activeTab
When the user clicks the toolbar icon and turns the extension on, the content script is injected into that tab only, so translation works immediately without a broad permission.

## scripting
Registers the content script for sites the user has allowed (chrome.scripting.registerContentScripts) and injects it into the current tab after the user turns it on. No remote code; all scripts ship inside the package.

## Host permissions (optional, *://*/*)
Requested at runtime only when the user explicitly allows a site (or chooses "Allow all sites") so the switch can attach automatically on later visits. Nothing is requested at install time. With the built-in engine, page content is processed locally by Chrome's Translator API and never transmitted. With a selected CLI engine, the page text to translate is sent through the installed CLI to its provider, as disclosed below.

## nativeMessaging (optional)
Requested only when the user selects a Claude or Codex CLI engine in Options. Connects to a separately installed local Native Messaging host, which invokes the user's already installed and logged-in CLI. Returning to the built-in engine removes the permission. Built-in translation does not require this permission. The extension does not distribute the CLI or request an API key.

## Remote code
No. All code is included in the package.

## Data usage
The developer has no server and does not collect or sell user data. With the built-in engine, page text is passed only to Chrome's built-in on-device Translator/LanguageDetector APIs and stays on this computer. With the Claude or Codex CLI engine, the text of pages you translate is sent to Anthropic or OpenAI through the CLI installed on this computer, under that provider's terms. Provider retention and use follow that provider's terms and privacy policy. This transmission occurs only when the user selects a CLI engine. Settings use chrome.storage.sync; engine selection uses chrome.storage.local. The extension keeps a temporary in-memory translation cache. Host logs contain only time, engine, exit code and a fixed error kind, without CLI output, raw stderr, requests or responses.

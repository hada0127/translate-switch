# Translate Switch — Privacy Policy / 개인정보 처리방침

_Last updated: 2026-12-04_

## English

**What the extension does.** Translate Switch replaces foreign-language text on web pages you choose with your language. You can use Chrome's built-in, on-device Translator and Language Detector APIs or choose a Claude or Codex CLI engine.

**Data the developer collects.** The extension has no developer server. The developer does not collect or sell your personal data, browsing history, or page content. The optional CLI data flow is described below.

**Page content and engine choice.** Page text is read only on sites where you turn translation on. With the built-in engine, translation runs on this computer and page content is never sent to the developer or a third party. With the Claude or Codex CLI engine, the text of pages you translate is sent to Anthropic or OpenAI through the CLI installed on this computer, under that provider's terms. Provider retention and use of that text are governed by the provider's terms and privacy policy. CLI engines are used only when you select one. Translations appear in the page; the extension keeps a temporary in-memory translation cache. Turning translation off restores the original text.

**CLI installation and logs.** CLI users separately install a Native Messaging host and their chosen CLI and log in through that CLI. The extension does not distribute the CLI, request an API key, or read and store authentication tokens. The host's persistent log contains only time, engine, exit code and a fixed error kind; it does not record CLI output, raw stderr, requests or responses. Temporary processing files are deleted on normal completion, timeout or disconnection. If the host itself is forcibly killed, cleanup may not run; temporary items older than one hour are removed on the next host start.

**Settings.** Site choices, languages, auto-translate preference, shortcut, switch position and highlight color are stored with `chrome.storage.sync`, which Chrome may synchronize across your devices according to Google's policies. The engine choice is stored in `chrome.storage.local` and is not synchronized to other PCs. The extension does not use these settings for another purpose.

**Permissions.** `storage` saves settings; `activeTab` and `scripting` attach the switch to the tab where you clicked the icon. Optional site access is requested when you allow a site or all sites, for automatic attachment on later visits. Optional `nativeMessaging` is requested only when you choose a CLI engine, to communicate with the locally installed host. Returning to the built-in engine removes that permission.

**Contact.** tarucy@gmail.com

## 한국어

**하는 일.** 번역 스위치는 사용자가 고른 웹 페이지의 외국어 문장을 사용자의 언어로 바꿔 보여 줍니다. Chrome 내장 번역·언어 감지 API(기기 내 처리) 또는 선택한 Claude·Codex CLI 엔진을 사용합니다.

**개발자가 수집하는 정보.** 확장 프로그램에는 개발자 서버가 없습니다. 개발자는 개인정보·방문 기록·페이지 내용을 수집하거나 판매하지 않습니다. 선택한 CLI를 통한 전송은 아래와 같습니다.

**페이지 내용과 엔진 선택.** 페이지 글은 사용자가 번역을 켠 사이트에서만 읽습니다. 내장 엔진을 쓰면 이 컴퓨터에서 번역하며 개발자나 제3자에게 전송되지 않습니다. Claude 또는 Codex CLI 엔진을 선택할 때만 이 컴퓨터에 설치된 CLI를 통해 번역할 페이지 글을 Anthropic 또는 OpenAI로 전송합니다. 전송된 글의 보관·이용에는 해당 제공자의 약관과 개인정보 처리방침이 적용됩니다. 번역 결과는 페이지에 표시되며, 확장 프로그램은 메모리에 임시 번역 캐시를 둡니다. 번역을 끄면 원문으로 돌아갑니다.

**CLI 설치와 로그.** CLI 사용자는 Native Messaging 호스트와 사용할 CLI를 따로 설치하고 CLI에서 로그인합니다. 확장 프로그램은 CLI를 배포하거나 API 키를 요구하거나 인증 토큰을 읽어 저장하지 않습니다. 호스트의 영구 로그에는 시각·엔진·종료코드·고정 오류 종류만 남으며, CLI 출력·stderr 원문·요청·응답은 기록하지 않습니다. 임시 처리 파일은 정상 종료·타임아웃·연결 단절 때 삭제합니다. 호스트 자체를 강제 종료하면 정리가 실행되지 않을 수 있으며, 다음 기동 때 1시간 지난 임시 항목을 삭제합니다.

**설정.** 사이트 목록, 언어, 자동 번역 여부, 단축키, 스위치 위치, 표시 색상은 `chrome.storage.sync`에 저장되며 Chrome이 Google 정책에 따라 다른 기기와 동기화할 수 있습니다. 엔진 선택은 `chrome.storage.local`에 저장되어 다른 PC로 동기화되지 않습니다. 확장 프로그램은 설정을 다른 목적으로 사용하지 않습니다.

**권한.** `storage`는 설정 저장, `activeTab`·`scripting`은 아이콘을 누른 탭에 스위치를 붙이는 데 사용합니다. 선택적 사이트 접근 권한은 다음 방문 때 자동으로 붙이기 위해 사용자가 사이트 또는 모든 사이트를 허용할 때 요청합니다. 선택 권한 `nativeMessaging`은 CLI 엔진을 고를 때만 요청하며, 설치된 로컬 호스트와 통신하는 데 사용합니다. 내장 엔진으로 돌아가면 이 권한을 제거합니다.

**문의.** tarucy@gmail.com

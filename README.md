# 번역 스위치 · Translate Switch

외국어가 섞인 웹 페이지에서 **그 외국어 문장만** 내 언어로 바꿔 보여 주는 Chrome 확장 프로그램입니다. 페이지를 통째로 번역하지 않습니다. 내장 엔진을 쓰면 이 컴퓨터에서 처리하며 페이지 내용이 외부로 나가지 않습니다. Claude 또는 Codex CLI 엔진을 선택하면 이 컴퓨터에 설치된 CLI를 통해 번역할 페이지 글을 Anthropic 또는 OpenAI로 전송하며, 해당 제공자의 약관이 적용됩니다. 번역된 부분에 마우스를 올리면 원문이 보입니다.

A Chrome extension that replaces only the foreign-language sentences on a page with your language, using Chrome's built-in on-device Translator API or an optional CLI engine. With the built-in engine, page content never leaves your computer. With the Claude or Codex CLI engine, the text of pages you translate is sent to Anthropic or OpenAI through the CLI installed on this computer, under that provider's terms. Hover translated text to see the original.

- 원문 언어: 자동 감지 또는 지정 · 번역 언어: Chrome 지원 39개 언어(기본값은 브라우저 언어)
- 사이트별 켜기/끄기, 또는 한 번 허용해 모든 사이트에서 사용 · 페이지를 열면 자동 번역
- 단축키 ⌘K / Ctrl+K · 스위치 위치·숨김·표시 색상 설정 · 화면 언어 40개
- Chrome 138 이상

## 설치 (개발용)
`chrome://extensions` → 개발자 모드 → 「압축해제된 확장 프로그램을 로드합니다」 → 이 폴더 선택.

1.5.0에서 업데이트한 뒤 이미 열린 탭은 한 번 새로고침해 주세요. 같은 격리 world에서 1.5.0이 감지되면 새 인스턴스를 시작하지 않고 새로고침을 안내합니다. 별도 world에서는 탐침이 기존 인스턴스를 볼 수 없어 새 인스턴스가 주입되지만, 1.5.0은 자동 정리할 수 없으므로 수동 새로고침이 필요합니다.

## CLI 엔진 설치·제거 (Mac·Windows)

기본 내장 엔진은 추가 설치 없이 사용합니다. CLI 엔진을 쓰려면 사용자가 PC에 Claude Code 또는 Codex CLI를 따로 설치하고 해당 CLI에서 로그인해야 합니다. 확장 프로그램은 CLI를 배포하지 않으며 API 키를 요구하거나 인증 토큰을 읽어 저장하지 않습니다.

1. 옵션에서 Claude 또는 Codex를 선택하고, 이때만 요청하는 선택 권한 `nativeMessaging`을 허용합니다.
2. 옵션의 설치 안내에서 이 확장 ID가 포함된 Mac 또는 Windows용 단일 설치 파일을 내려받습니다.
3. Mac은 터미널에서 `bash ~/Downloads/translate-switch-install-mac.sh`, Windows는 `translate-switch-install-win.bat`을 실행합니다. 옵션에서 「다시 확인」을 눌러 호스트·CLI 경로·버전을 확인합니다.
4. 제거할 때 Mac은 같은 파일에 `--uninstall`, Windows는 `-Uninstall`을 붙여 실행합니다. 옵션에서 내장 엔진으로 돌아가면 `nativeMessaging` 권한이 제거됩니다.

엔진 선택은 `chrome.storage.local`에 저장되어 다른 PC로 동기화되지 않습니다. 설치·통신 상세는 [`host/README.md`](host/README.md)를 참고하세요. 호스트를 직접 호출할 때는 응답을 다 받을 때까지 stdin을 열어 두어야 합니다. 처리 중 stdin이 닫히면 취소로 보고 응답 없이 종료합니다.

### 검증한 CLI 버전과 격리 범위

검증한 CLI 버전: **Claude Code 2.1.336 / Codex CLI 0.172.0**. 아래는 계획에 기록된 격리 실측의 명령 조합입니다. 다른 버전에서는 사용자가 동작·격리를 다시 확인해야 합니다. 런타임 도구 차단 셀프체크는 없습니다.

```sh
claude -p --tools "" --setting-sources "" --strict-mcp-config --mcp-config '{"mcpServers":{}}' --disable-slash-commands --no-session-persistence --output-format json --model sonnet
codex exec --sandbox read-only --skip-git-repo-check --ephemeral --ignore-user-config --ignore-rules --disable code_mode_host --disable shell_tool --disable unified_exec --disable apps --disable plugins --disable hooks -m gpt-6.2-sol -o "<tmp>/out.txt" -
```

Claude는 stdin으로 프롬프트를 받고, Codex는 `-`로 stdin을 읽어 임시 `out.txt`에 결과를 씁니다. 실행 시 현재 환경을 유지하되 `ANTHROPIC_API_KEY`, `CLAUDE_CONFIG_DIR`, `CLAUDE_CODE_PLUGIN_DIRS`, `CLAUDE_CODE_*`, `ORCA_*`를 제거하고 CLI 후보 경로를 PATH 앞에 붙입니다. 구독 로그인은 기존 CLI의 것을 사용합니다. `--bare`는 구독 로그인을 잃으므로 사용하지 않습니다.

해당 버전·명령에서 표식 파일의 토큰 유출이 관찰되지 않았다는 결과는 **제한적 회귀 검사**이며, 도구 부재를 증명하지 않습니다. Codex `collaboration.*` 서브에이전트가 같은 제한을 상속하는지는 `(unverified)`입니다. 호스트 자체가 강제 종료되면 고아 CLI 프로세스가 남을 수 있습니다 `(unverified)`. 남은 임시 파일은 다음 호스트 기동에서 1시간 지난 항목만 회수하며, 고아 프로세스는 회수하지 않습니다.

`host.log`에는 시각·엔진·종료코드·고정 오류 종류만 남습니다. CLI 출력, stderr 원문, 요청·응답은 영구 로그에 기록하지 않습니다. 처리 중 쓰는 임시 파일은 정상 종료·타임아웃·연결 단절 때 삭제합니다.

## 구조
| 파일 | 역할 |
|---|---|
| `manifest.json` | MV3 매니페스트 (`storage`·`scripting`·`activeTab`, 선택적 사이트 접근·`nativeMessaging` 권한) |
| `background.js` | 허용된 사이트에 content script 등록, 권한 허용 마무리 |
| `cli.js` | CLI 요청 중계·배치·캐시·취소 |
| `installer.js` | 호스트와 설치 템플릿을 단일 설치 파일로 조립 |
| `host/` | Mac·Windows Native Messaging 호스트와 설치·제거 템플릿 |
| `content.js` | 페이지 번역(격리 world, 노드 글자만 교체 + CSS Highlight), 알약 스위치, 툴팁, 단축키 |
| `popup.html/js` | 툴바 팝업: 모델 받기, 켜기/끄기, 자동 번역, 모든 사이트에서 사용 |
| `options.html/js` | 전체 설정 |
| `grant.html/js` | 페이지 위 레이어에서 사이트 접근 권한 요청 |
| `common.js` · `ui.js` · `ui.css` | 공용 상수·설정 저장·화면 조각 |
| `_locales/` | 40개 언어 문구 |
| `store/` | 스토어 등록 자료(설명문, 권한 사유, 스크린샷) |

## 개인정보
개발자 서버로 페이지 내용을 수집하지 않습니다. 내장 엔진은 기기에서 처리하고, CLI 엔진을 선택할 때만 번역할 페이지 글을 해당 제공자에게 전송합니다. 제공자의 보관·이용 조건이 적용됩니다. → [`privacy-policy.md`](privacy-policy.md) · [gist](https://gist.github.com/hada0127/1f5aba252ca56491f31d9f20ee7682e8)

## 라이선스
MIT

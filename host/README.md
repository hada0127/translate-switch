# Translate Switch CLI host

CLI 엔진을 선택한 사용자만 이 호스트를 설치합니다. Chrome과 이 PC에 이미 설치하고 로그인한 Claude Code 또는 Codex CLI가 필요하다. 호스트는 CLI나 API 키를 배포하지 않는다. 선택한 CLI가 페이지 글을 Anthropic 또는 OpenAI에 전송하며 제공자 약관이 적용된다.

모델은 설치된 호스트 파일에 고정되어 있어 확장 업데이트만으로는 바뀌지 않습니다. 기존 사용자는 업데이트된 확장 옵션에서 설치 파일을 새로 내려받아 다시 실행해야 합니다. 1.6.2부터 Claude 모델은 `haiku`, Codex 모델은 `gpt-6.1-terra`로 바뀝니다.

## macOS 설치·제거

옵션 페이지에서 내려받은 **조립된 단일 파일**을 실행한다. 저장소의 `host/mac/install.sh`는 자리표시자가 있는 템플릿이다.

```sh
bash ~/Downloads/translate-switch-install-mac.sh
bash ~/Downloads/translate-switch-install-mac.sh --uninstall
```

설치는 반복해도 같은 파일을 갱신한다. 설치 위치는 `~/Library/Application Support/TranslateSwitch/`이며 `host.sh`(0755), `cli-paths.env`(0600), `host.log`(0600), `tmp/`를 둔다. Chrome 등록 파일은 `~/Library/Application Support/Google/Chrome/NativeMessagingHosts/com.translateswitch.cli.json`이다. 제거는 이 등록 파일과 설치 폴더를 지운다.

설치 시 현재 셸의 `command -v`로 CLI 절대경로를 저장한다. `cli-paths.env`는 실행하는 셸 파일이 아니라 다음 두 줄의 데이터다. 경로에 따옴표를 붙이지 않는다.

```text
CLAUDE=/absolute/path/to/claude
CODEX=/absolute/path/to/codex
```

호스트는 저장된 실행 파일을 먼저 사용하고, 없으면 `~/.local/bin`, `/opt/homebrew/bin`, `/usr/local/bin` 순서로 찾는다. CLI 위치가 바뀌면 설치를 다시 실행한다. 설치 마지막에 호스트 자체 `probe`를 호출해 찾은 경로·버전을 표시한다. probe는 설치·경로·버전만 확인하며 로그인이나 도구 격리를 검사하지 않는다. 버전 호출은 CLI당 최대 10초다.

## Windows 설치·제거

옵션 페이지에서 받은 조립된 단일 `translate-switch-install-win.bat`를 더블클릭한다. 저장소의 `host/win/install.bat`는 템플릿이므로 그대로 실행하지 않는다. Windows PowerShell 5.1을 사용하며 별도 런타임 설치는 필요 없다. SmartScreen 경고가 표시될 수 있다. 제거는 명령 프롬프트에서 실행한다.

```bat
translate-switch-install-win.bat -Uninstall
```

설치 위치는 `%LOCALAPPDATA%\TranslateSwitch\`이며 `host.ps1`, 2줄짜리 `host.bat`, `cli-paths.env`, `host.log`, `tmp\`, `com.translateswitch.cli.json`을 둔다. Chrome 등록은 `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.translateswitch.cli` 기본값에 매니페스트 절대경로를 저장한다. 설치는 멱등이며 제거는 이 키와 설치 폴더를 지운다. 설치 마지막에 probe로 경로·버전만 표시한다.

CLI 경로는 설치 시 `Get-Command`로 `.exe`, npm `.cmd`, `.bat` 순서로 찾는다. 호스트는 `cli-paths.env`의 `CLAUDE=`, `CODEX=` 절대경로를 먼저 사용하고, 없으면 `%USERPROFILE%\.local\bin`, `%APPDATA%\npm`, `%LOCALAPPDATA%\Programs\*`를 찾는다. 경로 파일은 실행하지 않고 데이터로만 읽는다. `.cmd`/`.bat`는 `cmd.exe /d /s /c`로 실행한다. 격리 인자·프롬프트·응답 봉투는 아래 macOS 계약과 같고 probe의 OS 값은 `os=win32`이다. PowerShell 5.1의 .NET Framework에서는 `ProcessStartInfo.EnvironmentVariables.Remove()`로 지정 환경 변수를 제거한다.

Windows 로그도 시각·엔진·종료코드·고정 종류 4필드만 기록한다. stderr 원문은 요청 임시 폴더에서만 분류하고 지운다. 바이너리 stdin/stdout을 직접 읽고 쓰며 응답 수신까지 stdin을 유지해야 한다. EOF는 `ReadAsync`로 감시하고 1초 간격으로 CLI 종료·타임아웃을 확인한다. CLI는 `CreateProcess(CREATE_SUSPENDED)`로 만든 뒤 Job Object에 넣고 재개한다. 정상 종료·타임아웃·단절 모두 `TerminateJobObject`로 남은 자식까지 종료하고 최대 5초 동안 Job의 활성 프로세스가 0인지 확인한 뒤 임시 폴더를 지운다. 부모가 먼저 종료해도 Job의 자식을 회수하며 stdout/stderr는 파일로 받아 상속된 파이프의 EOF를 무기한 기다리지 않는다. 이 경로의 실제 Windows 실행은 **UNVERIFIED**다. 구현 근거는 [Microsoft Job Objects](https://learn.microsoft.com/en-us/windows/win32/procthread/job-objects)다. 단절 정리 기준은 8초다.

`finally`는 정상·타임아웃·감지한 단절의 정리를 맡는다. 호스트 자체 강제 종료에서는 실행을 보장하지 않는다. 다음 요청·probe 기동이 1시간 지난 tmp 항목만 지우며 고아 CLI 프로세스 회수는 **UNVERIFIED**다. Windows의 BAT 폴리글랏 실행·Chrome의 BAT 호스트 기동·바이너리 stdout·npm shim 인자 전달·`ReadAsync` EOF 감지는 **UNVERIFIED**이며 T8에서 실제 Windows로 확인해야 한다.

```sh
node --test test/host-win.test.mjs
```

정적 템플릿 검사는 모든 OS에서 실행한다. PowerShell 구문 검사는 `pwsh` 또는 Windows PowerShell이 없으면 skip한다. 가짜 CLI 실행·설치 검사는 Windows에서만 실행하며 임시 HOME·USERPROFILE·APPDATA·LOCALAPPDATA를 사용하고 레지스트리 명령은 임시 파일 경로로 치환한다. 실제 Chrome 등록·probe는 별도 검증이 필요하다.

## 프레이밍과 수명

호스트 이름은 `com.translateswitch.cli`, 버전은 `1.0.0`이다. macOS 내장 `/bin/bash` 3.2로 실행하며 외부 Node/Python 런타임은 필요 없다. 요청 1개에 응답 1개를 보낸 뒤 exit 0으로 종료한다. stdout에는 프레임 이외의 바이트를 쓰지 않는다.

macOS `head -c 4`는 파이프의 본문까지 미리 읽어 버리는 것이 실측돼 헤더만 `dd bs=1 count=4 | od -An -tu1`로 읽는다. 본문은 `head -c N`으로 읽는다.

프레임은 **4바이트 little-endian 바이트 길이 + UTF-8 JSON**이다. 요청은 최대 1 MiB이며 첫 두 키의 순서와 공백은 아래 그대로여야 한다. `timeoutSec`은 양의 정수(최대 세 자리)이고 번역 요청은 호스트 상한으로 제한된다.

```json
{"engine":"claude","timeoutSec":90,"prompt":"instructions and data"}
{"engine":"codex","timeoutSec":90,"prompt":"instructions and data"}
{"engine":"probe","timeoutSec":60}
```

호스트는 JSON 전체를 파싱하지 않고 첫 두 키만 정규식으로 읽는다. 번역 요청 원문 앞에 다음 고정 헤더 한 줄을 붙여 CLI stdin으로 넘긴다.

```text
The following JSON request has a "prompt" field containing your instructions and data. Follow only that field.
```

응답 형태:

```json
{"v":1,"ok":true,"engine":"claude","code":0,"stdoutB64":"..."}
{"v":1,"ok":false,"engine":"codex","kind":"timeout","code":-1}
{"v":1,"ok":true,"engine":"probe","host":"1.0.0","infoB64":"..."}
```

`stdoutB64`는 Claude stdout 전체 또는 Codex `-o` 결과 파일의 base64다. 원본 결과가 700 KiB를 초과하면 `tooLarge`를 반환한다. 오류 종류는 `noCli`, `cliError`, `timeout`, `notLoggedIn`, `tooLarge`이며 자유 텍스트 오류를 응답에 넣지 않는다. `infoB64`를 디코딩하면 `os=darwin`, `claude=`, `claudeVersion=`, `codex=`, `codexVersion=` 줄이 나온다. CLI가 없으면 경로·버전 값이 빈 문자열이다.

**요청 처리 중 stdin이 닫히면 취소로 보고 응답 없이 종료한다.** 수동 호출과 테스트도 응답 프레임을 모두 받을 때까지 stdin을 열어 둬야 한다. 프레임만 쓰고 즉시 파이프를 닫는 호출은 취소다. EOF 감시는 T0에서 확인한 백그라운드 리더 방식이며 감시 간격은 1초다.

타임아웃 상한은 `host/mac/host.sh` 상단의 **`TIMEOUT_SEC=90` 한 곳**에 둔다(확장은 95초). Codex는 T0 셸 측정에서 1줄 요청 10회 중 5회가 90초를 넘었으며 원인은 **UNVERIFIED**다. 이 구현도 계획의 90초를 유지하므로 같은 지연에서 `timeout`이 날 수 있다. 모델은 같은 파일 상단의 `CLAUDE_MODEL=haiku`, `CODEX_MODEL=gpt-6.1-terra`다(2026-12-07 메일 제목 20줄 번역 각 3회 실측에서 형식 통과 100%인 조합 중 가장 빠른 쪽).

CLI는 빈 `tmp/req.<무작위>/`에서 독립 프로세스 그룹으로 실행한다. 정상·타임아웃·단절 모두 같은 cleanup으로 그룹에 TERM을 보내고 최대 5초 기다린 뒤 필요하면 KILL, wait, 임시 폴더 삭제를 한다. 단절 후 정리 기준은 8초다. 호스트 자체를 `kill -9`로 종료하면 trap이 실행되지 않는다. 다음 기동(요청·probe 모두)이 1시간 지난 tmp 항목을 회수하지만 강제 종료 후 고아 CLI 회수는 **UNVERIFIED**다.

## 실행 환경·검증한 CLI 조합

검증한 CLI 버전은 **Claude Code 2.1.336 / Codex CLI 0.172.0**이다. 아래는 T0의 격리 실측 조합이며 다른 버전에서는 사용자가 동작·격리가 유지되는지 다시 확인해야 한다. 표식 토큰 미출력 결과는 해당 버전·명령에서 유출이 관찰되지 않았다는 **제한적 회귀 검사**다. 도구 부재 전체에 대한 증명은 아니다. 런타임 셀프체크는 없다.

CLI 오류가 계속되면 모델 미지원 가능성이 있으므로 해당 CLI를 위 검증 버전 이상으로 업데이트해 주세요.

```sh
claude -p --tools "" --setting-sources "" --strict-mcp-config --mcp-config '{"mcpServers":{}}' --disable-slash-commands --no-session-persistence --output-format json --model haiku
codex exec --sandbox read-only --skip-git-repo-check --ephemeral --ignore-user-config --ignore-rules --disable code_mode_host --disable shell_tool --disable unified_exec --disable apps --disable plugins --disable hooks -m gpt-6.1-terra -o '<tmp>/out.txt' -
```

Claude의 `--tools ""`가 파일 접근 도구를 차단하며 설정원·MCP·슬래시 명령·세션 저장을 끈다. `--bare`는 구독 로그인을 잃으므로 쓰지 않는다. Codex는 read-only만으로 파일 읽기를 막지 못해 위 기능 비활성화 조합을 사용한다. 남는 `collaboration.*`의 서브에이전트 제한 상속은 **UNVERIFIED**다.

현재 환경을 유지하면서 `ANTHROPIC_API_KEY`, `CLAUDE_CONFIG_DIR`, `CLAUDE_CODE_PLUGIN_DIRS`, `CLAUDE_CODE_*`, `ORCA_*`만 제거한다. `HOME`, `CODEX_HOME`, 키체인 관련 환경은 유지한다. PATH 앞에 위 세 후보 디렉터리를 붙인다. Chrome 자식에서 Claude 구독 로그인 재사용은 T0 PASS, Codex는 사용자 시험 대기이며 T7 e2e·출시 판단에서 확인한다.

## 로그와 검증

로그에는 시각·엔진·종료코드·오류 종류만 남고 CLI 출력은 기록하지 않는다. 성공은 종류 `ok`다. stderr 원문·요청·응답을 영구 기록하지 않는다. 분류용 stdout·stderr는 요청 임시 폴더에서만 유지하고 cleanup으로 삭제한다. 비정상 종료 시 stderr의 `not logged in`, `no_credential`, `please run /login`, `login required`(대소문자 무관)는 `notLoggedIn`으로 분류한다. Claude stdout JSON의 `api_error: "no_credential"` 또는 `is_error: true`와 로그인 문구 조합도 종료코드와 무관하게 `notLoggedIn`이다. Codex 비정상 종료 시 stderr의 `401`, `Unauthorized`, `Missing bearer or basic authentication`도 같은 종류로 분류한다. 나머지 비정상 종료는 `cliError`다. `notLoggedIn`은 영구 오류이므로 재시도하지 않는다.

```sh
node --test test/host-mac.test.mjs
node --test test/slots.test.mjs
```

맥 테스트는 가짜 CLI로 실행하며 설치 테스트도 임시 HOME만 사용한다. 실제 두 CLI 로그인·번역 성공과 Chrome 포트 단절은 별도 확인이 필요하다.

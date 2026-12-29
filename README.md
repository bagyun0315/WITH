# WITH

WITH는 AI 캐릭터와 대화하며 이야기를 이어가는 웹 앱입니다. 나만의 캐릭터를 만들고, 대화 보관함에서 지난 이야기를 다시 볼 수 있어요.

[WITH 웹 열기](https://with-character-ai.seokhyun031555.chatgpt.site/)

## 다른 PC에서 시작하기

이 공개 저장소는 UI 일부와 개발 문서를 제공합니다. 실제 서비스 코드는 기존 ChatGPT Sites 프로젝트에서 관리합니다. 두 폴더의 Git 이력은 분리해 두세요.

### 공개 UI 미리보기

Git과 Node.js 22.13 이상이 필요합니다. 검증 버전은 Node.js 26.6.0입니다. 별도 API 키나 외부 패키지가 필요하지 않습니다.

```sh
git clone --branch main https://github.com/bagyun0315/WITH.git
cd WITH
npm ci --ignore-scripts
npm run verify
npm run dev
```

[로컬 미리보기](http://127.0.0.1:4173/)에서 공지와 채팅 스타일을 확인하세요. 종료는 Ctrl+C입니다. `npm run build`로 만든 `dist/index.html`은 오프라인에서 열립니다. 예시 화면은 실제 로그인·채팅을 제공하지 않습니다.

`npm run verify`는 간단한 구문·파일 검사, 테스트, 빌드, Git 추적 파일과 스테이징 영역 검사를 차례로 실행합니다. 각각 `npm run lint`, `npm test`, `npm run build`, `npm run security`로 실행할 수 있습니다.

이미 복제했다면 `git status -sb`로 작업 내용을 확인하세요. 깨끗한 main에서만 `git pull --ff-only origin main`을 실행합니다. 미커밋 작업이나 분기가 있으면 우선 보존하고 `git fetch origin`과 `git log --left-right --oneline HEAD...origin/main`으로 차이를 검토하세요.

### 전체 앱 개발

1. 기존 WITH에 접근 가능한 동일 계정과 워크스페이스에서 Sites를 사용하세요. [인수인계 문서](HANDOFF.md)의 첫 요청을 붙여 넣고 **기존 WITH — 캐릭터와 이어지는 이야기** 소스를 공개 폴더 밖의 새 폴더에서 열도록 요청합니다. 새 사이트 생성, 재배포, 운영 환경변수 복사는 필요 없습니다.
2. Sites 최신 저장 버전과 체크아웃의 `git rev-parse HEAD`를 대조하세요. v52 이후 변경이 있다면 최신본을 보존합니다. Sites 도구가 없으면 권한 있는 소스 사본을 별도로 받아야 합니다.
3. 전체본 루트에서 Node.js 24.24.0과 pnpm 11.25.0을 권장합니다. pnpm이 없으면 아래 명령의 `pnpm` 대신 `npx --yes pnpm@11.25.0`을 사용할 수 있습니다. 관리형 Sites 환경에서는 Sites 설치·빌드 도구를 따르세요.

```sh
pnpm install --frozen-lockfile
node --test "tests/*.test.mjs"
pnpm exec tsc --noEmit --incremental false
pnpm build
pnpm dev --hostname 127.0.0.1
```

서버가 준비되면 [개발 모드 로그인 화면](http://127.0.0.1:5173/?entry=login)을 여세요. Windows에서 설정 경로 충돌이 있으면 [검증한 PowerShell 설정](KNOWN_ISSUES.md)을 먼저 적용하세요. 빌드 결과만 보려면 개발 서버를 종료하고 `pnpm start --port 8787` 실행 후 [빌드 모드 로그인 화면](http://127.0.0.1:8787/?entry=login)을 확인하세요.

전체본의 `pnpm lint`는 별도로 실행하세요. 기존 오류는 [알려진 문제](KNOWN_ISSUES.md)에 정리했습니다. 빌드와 단위 테스트에 운영 키나 DB가 필요하지 않습니다. 실서비스 연동은 별도 권한과 설정이 필요합니다. [.env.example](.env.example)은 변수명만 참고하세요. 전체본의 기존 `.env.local`을 덮어쓰지 마세요.

### Codex Cloud와 ChatGPT Work

- **Cloud**에서 기존 WITH 환경을 선택하세요. 없으면 설정 → Codex 클라우드 → 환경 만들기 → `bagyun0315/WITH`만 선택 → 시작 순서입니다. Node.js와 Git을 확인하고 공개본에서 `npm ci --ignore-scripts`와 `npm run verify`를 실행하도록 설정하세요. 변경 사항과 접근 범위를 검토하고 환경을 저장·게시한 뒤 새 작업에서 확인하세요. 운영 키는 필요 없습니다. [공식 환경 안내](https://learn.chatgpt.com/docs/environments/cloud-environments)
- **ChatGPT Work**에서는 설정 → 플러그인 → GitHub에서 기존 연결을 확인하세요. “bagyun0315/WITH main의 HANDOFF.md와 PROGRESS.md를 직접 읽고 기준 커밋, 재현 방법, 위험과 우선순위를 근거 파일과 함께 정리해 줘”라고 요청하세요. 공개본에 없는 내용은 추정하지 않습니다. [GitHub 연결 안내](https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt)
- **역할 분담**은 Work가 기획·조사·오류 분석과 인수 조건을 정리하고 Codex가 코드 수정·테스트·디버깅을 수행하는 방식입니다. 두 세션은 [작업 지침](AGENTS.md), [진행 상황](PROGRESS.md), [인수인계](HANDOFF.md), [구조](ARCHITECTURE.md)를 공유합니다. 이전 대화나 로컬 미저장 파일은 자동 이전 대상으로 간주하지 않습니다.

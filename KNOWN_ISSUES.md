# 확인된 문제와 검증 범위

## 전체본 v52

- 별도 폴더에서 잠금 파일로 설치하고 `pnpm lint`를 실행하면 오류 28개와 경고 26개로 종료된다. 명시적 any, React 렌더링과 effect, 내부 링크, prefer-const 등이 포함된다. 기존 소스나 검사 규칙을 자동 수정하지 않았다. 테스트·타입 검사·빌드 결과와 별도로 기록한다.
- 현재 선연락은 사이트가 열린 상태를 전제로 한다. 앱을 닫은 뒤의 푸시는 지원 확인 전까지 완료 항목에 넣지 않는다.
- 과거 실험에서는 무료 API 사용 한도와 응답 지연이 있었다. 이번에는 실제 AI 호출, 장시간 대화 실험, 실계정 로그인, 저장 데이터 검증을 하지 않았다.
- 새 폴더에는 기존 사용자와 DB가 없다. DB 기반 화면에서 스키마가 없다는 오류가 나면 대상과 권한을 먼저 확인한다. 운영 DB를 연결하거나 초기화하지 않는다.

## 개발 환경

Windows에서 Node.js 26.6.0으로 전체본 개발 서버를 시작할 때 연결 지연과 `ECONNRESET`이 발생했다. 버전만이 원인인지는 확인하지 않았다. Node.js 24.24.0, pnpm 11.25.0, 별도 로컬 설정 경로 조합에서는 개발 서버가 정상 응답했다. 전체본 루트의 PowerShell 세션에서 다음을 사용한다.

```powershell
node --version
$env:XDG_CONFIG_HOME = Join-Path $PWD '.sites-runtime/xdg'
$env:WRANGLER_HOME = Join-Path $PWD '.sites-runtime/wrangler-home'
$env:MINIFLARE_REGISTRY_PATH = Join-Path $PWD '.sites-runtime/registry24'
$env:WRANGLER_REGISTRY_PATH = $env:MINIFLARE_REGISTRY_PATH
$env:WRANGLER_SEND_METRICS = 'false'
$env:CLOUDFLARE_CF_FETCH_ENABLED = 'false'
pnpm dev --hostname 127.0.0.1
```

처음 실행할 때 의존성 최적화에 시간이 걸린다. 로그인 화면만 확인할 때는 `/?entry=login`으로 접속한다. 빌드된 앱은 Node.js 26.6.0의 로컬 Wrangler에서도 응답했다.

- GitHub만 복제하면 공개 미리보기만 실행된다. 전체본은 [README](README.md)의 Sites 절차를 따른다.
- 의존성 설치 전 전체 테스트를 실행하면 TypeScript 모듈을 찾지 못할 수 있다. 설치 완료 후 재시도한다. DNS 오류가 나면 허용된 패키지 레지스트리 연결을 확인한다.
- 보안 검사는 패턴과 공개 경로 목록에 의존한다. 새 커밋의 작성자 이메일, 자유 형식 텍스트, 새 파일은 별도로 검토한다.

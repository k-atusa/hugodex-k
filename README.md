# hugodex-k

Hugo + GitHub Pages 기반 정적 블로그 엔진과 로컬 마크다운 에디터입니다. KaTeX와 Mermaid를 `static/vendor/`에 내장해 외부 CDN 없이 동작합니다.

## 시작하기

```bash
git clone https://github.com/k-atusa/hugodex-k.git
cd hugodex-k
python dev.py
```

실행하면 `http://localhost:3000/editor/`가 열립니다. 브라우저를 자동으로 열지 않으려면 `python dev.py --no-browser`를 사용합니다.

## 사이트 정보 설정

블로그 제목(사용자명), 부제, 저작권은 [hugo.yaml](hugo.yaml)에서 변경합니다. 현재 예시 저장소는 사용자 `TestUser`, 부제 `Hugodex-k blog test`로 설정되어 있습니다.

```yaml
title: "TestUser"
params:
  author: "TestUser"
  description: "Hugodex-k blog test"
  copyright: "© 2026 TestUser"
```

다국어(`languages.ko`, `languages.en`) 아래의 `title`과 `params.description`도 함께 수정하면 언어별 헤더·메타 태그가 맞춰집니다.

## 구성

- **포스트 (`/`, `/posts/`)**: 최신순 글 목록 (목록 / 큰 카드 / 작은 카드 전환), 글 개수는 하단 푸터에 표시
- **카테고리 (`/categories/`)**: 폴더 단위 분류 (기본 축소 상태), 개별 카테고리 페이지(`/categories/{name}/`)
- **태그 (`/tags/`)**: 가나다순(알파벳순) 고정 정렬 및 검색 필터
- **수식 / 다이어그램**: KaTeX (`$...$`, `$$...$$`), Mermaid 코드 블록, 인라인 SVG, 인터랙티브 HTML 위젯
- **코드 블록**: Chroma 문법 강조 (라이트/다크), 복사 버튼
- **댓글**: Giscus (GitHub Discussions 기반, 라이트/다크 테마 자동 연동)
- **다국어**: 한국어(`index.md`) / 영어(`index.en.md`)
- **로컬 에디터 (`static/editor/`)**: 실시간 미리보기, 우측 속성 인스펙터(가시성·카테고리·태그·첨부 파일·삭제), 통합 삽입 메뉴, 줄 번호·줄 바꿈·스크롤 동기화

## 글 작성

`python dev.py` 실행 후 에디터에서 작성하거나, `content/posts/{category}/{slug}/index.md` (미분류는 `content/posts/{slug}/index.md`)를 직접 만듭니다. 에디터에서 카테고리를 바꾸면 실제 폴더 위치가 자동으로 동기화됩니다.

```markdown
---
title: "글 제목"
date: 2026-11-18T10:00:00+09:00
draft: false
categories: ["분산 시스템"]
tags: ["알고리즘", "네트워크"]
math: true
mermaid: true
---

본문
```

포스트 폴더에 이미지를 두면 본문에서는 원본으로, 카드 목록에서는 `512x320` WebP 썸네일로 표시됩니다. 영문 글은 같은 폴더에 `index.en.md`로 둡니다. 특정 글의 댓글을 끄려면 frontmatter에 `comments: false`를 추가합니다.

## 댓글 (Giscus) 설정

[Giscus](https://giscus.app/ko)는 GitHub Discussions를 저장소로 사용하는 정적 사이트용 댓글 시스템입니다.

### 1. 저장소 준비
1. 댓글을 저장할 **공개(Public)** GitHub 저장소를 준비합니다. (블로그 저장소를 그대로 써도 됩니다.)
2. 저장소 **Settings → General → Features**에서 **Discussions**를 체크해 활성화합니다.

### 2. Giscus 앱 설치
1. [github.com/apps/giscus](https://github.com/apps/giscus)에 접속해 **Install**을 누릅니다.
2. 댓글을 연결할 저장소(또는 모든 저장소)에 권한을 부여합니다.

### 3. ID 값 발급
1. [giscus.app/ko](https://giscus.app/ko) 설정 페이지에 접속합니다.
2. **저장소** 입력란에 `사용자명/저장소명`을 입력합니다. (예: `TestUser/blog`)
3. **페이지 ↔️ Discussions 연결 방법**에서 `pathname`(권장)을 선택합니다.
4. **Discussion 카테고리**에서 `Announcements`(또는 댓글용으로 만든 카테고리)를 선택합니다.
5. 페이지 하단에 생성되는 `<script>` 태그에서 아래 네 값을 복사합니다.
   - `data-repo` → `repo`
   - `data-repo-id` → `repoId`
   - `data-category` → `category`
   - `data-category-id` → `categoryId`

### 4. `hugo.yaml`에 입력
`hugo.yaml`의 `params.giscus` 항목을 아래처럼 수정하고 `enabled: true`로 바꿉니다.

```yaml
params:
  giscus:
    enabled: true
    repo: "TestUser/blog"
    repoId: "R_kgDO..."
    category: "Announcements"
    categoryId: "DIC_kwDO..."
    mapping: "pathname"
    strict: "0"
    reactionsEnabled: "1"
    emitMetadata: "0"
    inputPosition: "bottom"
    lang: "" # 비워두면 페이지 언어(ko/en)를 자동으로 따릅니다.
    lightTheme: "noborder_light"
    darkTheme: "noborder_dark"
```

- `lightTheme` / `darkTheme`: 댓글 영역 근처에 진입할 때 현재 테마로 스크립트를 지연 주입(`IntersectionObserver`, OAuth `?giscus=`/`#giscusContainer` 복귀 시 즉시 로드)하며, 로드 중·후의 라이트/다크 토글은 `data-theme` 갱신 및 `postMessage`(`setConfig`)로 동기화됩니다.
- `strict`, `reactionsEnabled`, `emitMetadata`는 `"0"`/`"1"` 문자열을 권장합니다(템플릿에서 숫자 `0`/`1` 및 불리언 `true`/`false`도 `"0"`/`"1"`로 정규화됩니다).
- `strict: "0"`은 GitHub Discussions 퍼지 검색을 사용하므로, 경로가 비슷한 글 사이의 오매칭을 피하려면 `"1"` 설정을 권장합니다.
- `mapping: "pathname"`과 `defaultContentLanguageInSubdir: false` 조합에서는 한국어(`/posts/.../`)와 영어(`/en/posts/.../`) 글의 댓글 스레드가 분리되며, 프로젝트 페이지(`/<repo>/posts/.../`)에서는 저장소 이름이 바뀌면 `pathname` 매핑도 달라집니다.
- 특정 글에서만 댓글을 숨기려면 해당 글 frontmatter에 `comments: false`를 넣습니다.
- 로컬 `dev.py` 에디터 미리보기에는 댓글 위젯이 표시되지 않으며, Hugo 빌드 결과(배포 페이지)에서만 동작합니다.

## 배포

`main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 Hugo Extended 0.139.0으로 빌드해 GitHub Pages에 배포합니다.

저장소 **Settings → Pages → Source**에서 **GitHub Actions**를 선택해 두어야 합니다.

## 디렉터리 구조

```
hugodex-k/
├── content/posts/{category}/{slug}/  # 카테고리 폴더와 동기화된 번들 (index.md, index.en.md, 첨부 이미지)
├── layouts/                # Hugo 템플릿 (home, posts, categories, tags, single)
├── static/
│   ├── css/                # main.css, chroma.css
│   ├── js/                 # blog.js
│   ├── editor/             # 로컬 웹 에디터
│   └── vendor/             # KaTeX, Mermaid 로컬 번들
├── i18n/                   # ko.yaml, en.yaml
├── hugo.yaml
└── dev.py                  # 로컬 개발 서버 및 REST API
```

## 라이선스

MIT

# hugodex-k

Hugo + GitHub Pages 기반 정적 블로그와 로컬 마크다운 에디터입니다. KaTeX와 Mermaid를 `static/vendor/`에 포함해 외부 CDN 없이 동작합니다.

## 시작하기

```bash
git clone https://github.com/k-atusa/hugodex-k.git
cd hugodex-k
python dev.py
```

실행하면 `http://localhost:3000/editor/`가 열립니다. 브라우저를 자동으로 열지 않으려면 `python dev.py --no-browser`를 사용합니다.

## 구성

- **포스트 (`/`, `/posts/`)**: 최신순 글 목록 (목록 / 큰 카드 / 작은 카드 보기 전환)
- **카테고리 (`/categories/`)**: 폴더 단위로 글 분류, 개별 카테고리 페이지(`/categories/{name}/`)
- **태그 (`/tags/`)**: 태그 검색·정렬 및 태그별 글 필터(`/tags/{name}/`)
- **수식 / 다이어그램**: KaTeX (`$...$`, `$$...$$`), Mermaid 코드 블록, 인라인 SVG
- **코드 블록**: Chroma 문법 강조 (라이트/다크), 복사 버튼
- **다국어**: 한국어(`index.md`) / 영어(`index.en.md`)
- **로컬 에디터 (`static/editor/`)**: 실시간 미리보기(코드 하이라이팅·수식·다이어그램·이미지 경로), 다크 모드, 폴더별 필터, 첨부 파일 관리, 줄 번호 및 줄 바꿈 토글

## 디렉터리 구조

```
hugodex-k/
├── content/posts/{slug}/   # index.md, index.en.md, 첨부 이미지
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

## 글 작성

`python dev.py` 실행 후 에디터에서 작성하거나, `content/posts/{slug}/index.md`를 직접 만듭니다.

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

포스트 폴더에 이미지를 두면 본문에서는 원본으로, 목록에서는 `512x320` WebP 썸네일로 표시됩니다. 영문 글은 같은 폴더에 `index.en.md`로 둡니다.

## 배포

`main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 Hugo Extended 0.139.0으로 빌드해 GitHub Pages에 배포합니다.

저장소 Settings > Pages > Source에서 **GitHub Actions**를 선택해 두어야 합니다.

## 라이선스

MIT

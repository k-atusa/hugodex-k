---
title: "기능 테스트"
date: 2026-11-18T10:00:00+09:00
draft: false
categories: ["쇼케이스"]
tags: ["LaTeX", "KaTeX", "Mermaid", "Chroma", "쇼케이스"]
math: true
mermaid: true
---

`hugodex-k`에서 지원하는 렌더링 요소(KaTeX, Mermaid, 인라인 SVG, HTML 위젯, 이미지, 코드 블록, 콜아웃, 표, 탭)를 확인하는 문서입니다.

## 1. 이미지 및 썸네일

포스트 폴더의 `image.jpg`는 목록에서 `512x320` WebP 썸네일로 축소되고, 본문에는 원본이 표시됩니다.

![테스트 이미지](image.jpg)

## 2. LaTeX 수식 (KaTeX)

### 2.1 인라인 수식
본문 안에 들어가는 인라인 수식 예시:
- 오일러 공식: $e^{i\pi} + 1 = 0$
- 극한: $\lim_{x \to 0} \frac{\sin x}{x} = 1$
- 기호: $\forall x \in \mathbb{R}$, $\exists \epsilon > 0$, $\alpha, \beta, \gamma, \delta, \lambda, \mu, \sigma, \omega, \Omega, \Delta$

### 2.2 블록 수식
폭이 넓은 수식은 모바일 화면에서 가로 스크롤됩니다.

가우스 적분(Gaussian Integral):
$$
\int_{-\infty}^{\infty} e^{-x^2} \, dx = \sqrt{\pi}
$$

맥스웰 방정식(Maxwell's Equations):
$$
\begin{aligned}
\nabla \cdot \mathbf{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \cdot \mathbf{B} &= 0 \\
\nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
\nabla \times \mathbf{B} &= \mu_0 \left( \mathbf{J} + \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t} \right)
\end{aligned}
$$

행렬 및 연립방정식:
$$
\mathbf{A} = \begin{pmatrix} a_{11} & a_{12} & a_{13} \\ a_{21} & a_{22} & a_{23} \\ a_{31} & a_{32} & a_{33} \end{pmatrix}, \quad
f(x) = \begin{cases} 
x^2 \sin\left(\frac{1}{x}\right), & x \neq 0 \\ 
0, & x = 0 
\end{cases}
$$

## 3. 다이어그램 (Mermaid)

### 3.1 순서도 (Flowchart)

```mermaid
graph TD
    A[시작: 클라이언트 요청] --> B{캐시 존재 여부}
    B -- 적중 (Hit) --> C[캐시된 응답 반환]
    B -- 누락 (Miss) --> D[DB 조회 및 비즈니스 로직]
    D --> E[캐시 갱신 및 메모리 적재]
    E --> C
    C --> F[클라이언트에 200 OK 응답]
```

### 3.2 시퀀스 다이어그램 (Sequence)

```mermaid
sequenceDiagram
    autonumber
    actor User as 사용자
    participant Front as 프론트엔드
    participant API as dev.py 로컬 API
    participant Disk as 파일 시스템
    User->>Front: 글 수정 후 Ctrl+S 입력
    Front->>API: PUT /api/posts/{slug}
    API->>Disk: index.md 직렬화 및 저장
    Disk-->>API: 쓰기 완료 (OK)
    API-->>Front: 200 OK (저장 성공)
    Front->>User: "저장 완료" 알림 표시
```

## 4. 인라인 SVG

마크다운 본문에 `<svg>`를 직접 넣어 벡터 도식을 그릴 수 있습니다. `viewBox`를 지정하면 화면 크기에 맞춰 축소됩니다.

<svg viewBox="0 0 540 116" width="100%" xmlns="http://www.w3.org/2000/svg" style="max-width: 100%; height: auto; margin: 1.5rem auto; display: block;">
  <rect x="8" y="22" width="144" height="72" rx="10" fill="var(--bg-secondary, #f5f5f4)" stroke="var(--hairline-strong, rgba(24,24,27,0.16))" stroke-width="1"/>
  <text x="80" y="63" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-primary, #18181b)">클라이언트</text>

  <line x1="158" y1="58" x2="212" y2="58" stroke="var(--text-muted, #71717a)" stroke-width="1.5" stroke-dasharray="4 4"/>
  <polygon points="212,53 222,58 212,63" fill="var(--text-muted, #71717a)"/>

  <rect x="228" y="22" width="144" height="72" rx="10" fill="var(--info-soft, rgba(55,48,163,0.08))" stroke="var(--info, #3730a3)" stroke-width="1.25"/>
  <text x="300" y="63" text-anchor="middle" font-size="13" font-weight="600" fill="var(--info, #3730a3)">API 게이트웨이</text>

  <line x1="378" y1="58" x2="424" y2="58" stroke="var(--text-muted, #71717a)" stroke-width="1.5"/>
  <polygon points="424,53 434,58 424,63" fill="var(--text-muted, #71717a)"/>

  <rect x="440" y="22" width="92" height="72" rx="10" fill="var(--bg-secondary, #f5f5f4)" stroke="var(--hairline-strong, rgba(24,24,27,0.16))" stroke-width="1"/>
  <text x="486" y="63" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-primary, #18181b)">DB</text>
</svg>

## 5. 인터랙티브 HTML 위젯

Goldmark의 `unsafe: true` 설정으로 본문에 `<canvas>`, `<input>`, `<script>` 등을 직접 배치할 수 있습니다.

<div class="interactive-widget">
  <div style="font-weight: 600; margin-bottom: 0.5rem; font-size: 0.9rem;">사인파 진폭</div>
  <div style="display: flex; gap: 0.75rem; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap;">
    <label for="sineAmpRange" style="font-size: 0.85rem; font-weight: 500;">진폭 조절:</label>
    <input type="range" id="sineAmpRange" min="10" max="90" value="45" style="cursor: pointer;">
    <span id="sineAmpDisplay" style="font-family: monospace; font-weight: 600; color: var(--text-primary, #18181b);">45</span>
  </div>
  <canvas id="sineWaveCanvas" width="540" height="90" style="width: 100%; max-width: 540px; height: 90px; background: #18181b; border-radius: 8px; display: block;"></canvas>
  <script>
    (function() {
      const canvas = document.getElementById('sineWaveCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const slider = document.getElementById('sineAmpRange');
      const display = document.getElementById('sineAmpDisplay');
      function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 45);
        ctx.lineTo(canvas.width, 45);
        ctx.stroke();
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const amp = slider ? Number(slider.value) : 45;
        for (let x = 0; x < canvas.width; x++) {
          const y = 45 + Math.sin(x * 0.04) * (amp * 0.4);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      if (slider) {
        slider.oninput = function() {
          if (display) display.innerText = this.value;
          draw();
        };
      }
      draw();
    })();
  </script>
</div>

## 6. 코드 블록 (Chroma)

우측 상단 버튼으로 코드를 복사할 수 있습니다.

```python
def quicksort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

print(quicksort([3, 6, 8, 10, 1, 2, 1]))
```

## 7. 콜아웃

{{< callout type="theorem" title="피타고라스 정리" >}}
직각삼각형에서 빗변의 길이의 제곱은 다른 두 변의 길이의 제곱의 합과 같다:
$$
a^2 + b^2 = c^2
$$
{{< /callout >}}

{{< callout type="tip" title="이미지 썸네일" >}}
포스트 폴더에 이미지를 넣으면 첫 번째 이미지를 기준으로 `512x320` 썸네일이 생성됩니다.
{{< /callout >}}

{{< callout type="warning" title="주의" >}}
긴 수식은 모바일 가독성을 위해 인라인 대신 `$$...$$` 블록으로 작성하세요.
{{< /callout >}}

## 8. 표

| 구성 요소 | 기술 | 설명 |
| :--- | :--- | :--- |
| 정적 사이트 생성기 | Hugo Extended 0.139 | 빌드 및 이미지 처리 |
| 수식 | KaTeX | 로컬 번들 수식 렌더링 |
| 다이어그램 | Mermaid / SVG | 텍스트 기반 다이어그램 및 벡터 그래픽 |
| 로컬 서버 | Python 3 (`dev.py`) | 표준 라이브러리 기반 편집 서버 |

## 9. 탭 컴포넌트 (Tabs)

{{< tabs >}}
{{< tab name="Python" >}}
```python
def greet(name: str) -> str:
    return f"Hello, {name}!"
```
{{< /tab >}}
{{< tab name="Go" >}}
```go
package main

import "fmt"

func Greet(name string) string {
    return fmt.Sprintf("Hello, %s!", name)
}
```
{{< /tab >}}
{{< tab name="TypeScript" >}}
```typescript
export function greet(name: string): string {
    return `Hello, ${name}!`;
}
```
{{< /tab >}}
{{< /tabs >}}
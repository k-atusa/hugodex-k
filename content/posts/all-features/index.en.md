---
title: "Feature Showcase"
date: 2026-11-18T10:00:00+09:00
draft: false
categories: ["Showcase"]
tags: ["LaTeX", "KaTeX", "Mermaid", "Chroma", "Showcase"]
math: true
mermaid: true
---

Reference post covering KaTeX math, Mermaid diagrams, inline SVG, HTML widgets, images, code blocks, callouts, tables, and tabs.

## 1. Images and Thumbnails

`image.jpg` in this bundle is resized to a `512x320` WebP thumbnail on list pages while rendering at full size inside the article.

![Showcase Test Image](image.jpg)

## 2. LaTeX Math (KaTeX)

### 2.1 Inline Math
- Euler's Identity: $e^{i\pi} + 1 = 0$
- Limits: $\lim_{x \to 0} \frac{\sin x}{x} = 1$
- Symbols: $\forall x \in \mathbb{R}$, $\exists \epsilon > 0$, $\alpha, \beta, \gamma, \delta, \lambda, \mu, \sigma, \omega, \Omega, \Delta$

### 2.2 Display Math
Wide equations scroll horizontally on narrow viewports.

Gaussian Integral:
$$
\int_{-\infty}^{\infty} e^{-x^2} \, dx = \sqrt{\pi}
$$

Maxwell's Equations:
$$
\begin{aligned}
\nabla \cdot \mathbf{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \cdot \mathbf{B} &= 0 \\
\nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
\nabla \times \mathbf{B} &= \mu_0 \left( \mathbf{J} + \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t} \right)
\end{aligned}
$$

Matrices and System of Cases:
$$
\mathbf{A} = \begin{pmatrix} a_{11} & a_{12} & a_{13} \\ a_{21} & a_{22} & a_{23} \\ a_{31} & a_{32} & a_{33} \end{pmatrix}, \quad
f(x) = \begin{cases} 
x^2 \sin\left(\frac{1}{x}\right), & x \neq 0 \\ 
0, & x = 0 
\end{cases}
$$

## 3. Diagrams (Mermaid)

### 3.1 Flowchart

```mermaid
graph TD
    A[Start: Client Request] --> B{Cache Exists?}
    B -- Cache Hit --> C[Return Cached Response]
    B -- Cache Miss --> D[Database Query & Business Logic]
    D --> E[Update Cache in Memory]
    E --> C
    C --> F[Send 200 OK Response]
```

### 3.2 Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as Writer
    participant Front as Web Editor
    participant API as dev.py Local Server
    participant Disk as File System
    User->>Front: Edit content & press Ctrl+S
    Front->>API: PUT /api/posts/{slug}
    API->>Disk: Serialize and write index.md
    Disk-->>API: Write completed (OK)
    API-->>Front: 200 OK (Saved)
    Front->>User: Display "Saved" status
```

## 4. Inline SVG

Raw `<svg>` elements can be embedded directly in Markdown and scale via `viewBox`.

<svg viewBox="0 0 540 116" width="100%" xmlns="http://www.w3.org/2000/svg" style="max-width: 100%; height: auto; margin: 1.5rem auto; display: block;">
  <rect x="8" y="22" width="144" height="72" rx="10" fill="var(--bg-secondary, #f5f5f4)" stroke="var(--hairline-strong, rgba(24,24,27,0.16))" stroke-width="1"/>
  <text x="80" y="63" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-primary, #18181b)">Client</text>

  <line x1="158" y1="58" x2="212" y2="58" stroke="var(--text-muted, #71717a)" stroke-width="1.5" stroke-dasharray="4 4"/>
  <polygon points="212,53 222,58 212,63" fill="var(--text-muted, #71717a)"/>

  <rect x="228" y="22" width="144" height="72" rx="10" fill="var(--info-soft, rgba(55,48,163,0.08))" stroke="var(--info, #3730a3)" stroke-width="1.25"/>
  <text x="300" y="63" text-anchor="middle" font-size="13" font-weight="600" fill="var(--info, #3730a3)">API Gateway</text>

  <line x1="378" y1="58" x2="424" y2="58" stroke="var(--text-muted, #71717a)" stroke-width="1.5"/>
  <polygon points="424,53 434,58 424,63" fill="var(--text-muted, #71717a)"/>

  <rect x="440" y="22" width="92" height="72" rx="10" fill="var(--bg-secondary, #f5f5f4)" stroke="var(--hairline-strong, rgba(24,24,27,0.16))" stroke-width="1"/>
  <text x="486" y="63" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-primary, #18181b)">DB</text>
</svg>

## 5. Interactive HTML Widget

With `unsafe: true` enabled, `<canvas>`, `<input>`, and `<script>` blocks work in both the editor preview and built pages.

<div class="interactive-widget">
  <div style="font-weight: 600; margin-bottom: 0.5rem; font-size: 0.9rem;">Sine Wave Amplitude</div>
  <div style="display: flex; gap: 0.75rem; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap;">
    <label for="sineAmpRangeEn" style="font-size: 0.85rem; font-weight: 500;">Amplitude:</label>
    <input type="range" id="sineAmpRangeEn" min="10" max="90" value="45" style="cursor: pointer;">
    <span id="sineAmpDisplayEn" style="font-family: monospace; font-weight: 600; color: var(--text-primary, #18181b);">45</span>
  </div>
  <canvas id="sineWaveCanvasEn" width="540" height="90" style="width: 100%; max-width: 540px; height: 90px; background: #18181b; border-radius: 8px; display: block;"></canvas>
  <script>
    (function() {
      const canvas = document.getElementById('sineWaveCanvasEn');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const slider = document.getElementById('sineAmpRangeEn');
      const display = document.getElementById('sineAmpDisplayEn');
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

## 6. Code Blocks

Use the copy button in the header to copy code.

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

## 7. Callouts

{{< callout type="theorem" title="Pythagorean Theorem" >}}
In any right-angled triangle, the area of the square whose side is the hypotenuse is equal to the sum of the areas of the squares on the other two sides:
$$
a^2 + b^2 = c^2
$$
{{< /callout >}}

{{< callout type="tip" title="Thumbnails" >}}
Adding an image to a post bundle generates a `512x320` thumbnail from the first image.
{{< /callout >}}

## 8. Table

| Component | Technology | Role |
| :--- | :--- | :--- |
| SSG | Hugo Extended 0.139 | Build and image pipeline |
| Math | KaTeX | Bundled LaTeX rendering |
| Diagrams | Mermaid / SVG | Text-based diagrams and vector graphics |
| Local Server | Python 3 (`dev.py`) | Zero-dependency editing server |

## 9. Tabs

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
{{< /tabs >}}

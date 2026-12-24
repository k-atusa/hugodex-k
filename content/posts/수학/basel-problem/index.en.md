---
title: "The Basel Problem: A Complete Proof That Σ 1/n² = π²/6"
date: 2026-12-24T23:33:00+09:00
draft: false
categories: ["Mathematics"]
tags: ["Number Theory", "Analysis", "Infinite Series", "Proof"]
math: true
mermaid: false
---

Take the positive integers $1, 2, 3, 4, \dots$, square them, invert them, and add them up forever. There is no circle in the question, no angle, no rotation—only pure integer arithmetic. Yet the sum lands squarely on $\pi$, squared, divided by six.

Of all theorems in mathematics, the **Basel Problem** is the one I find most astonishingly beautiful. Euler first solved it in 1734, but below is Cauchy's elementary proof: using nothing beyond **trigonometry, the binomial theorem, Vieta's relation, and the squeeze theorem**, it reaches both convergence and the exact value without a single hand-wave.

{{< callout type="theorem" title="The Basel Problem (Euler, 1734)" >}}
The infinite series below converges, and its sum is $\dfrac{\pi^2}{6}$:
$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = 1 + \frac{1}{4} + \frac{1}{9} + \frac{1}{16} + \cdots = \frac{\pi^2}{6}.
$$
{{< /callout >}}

---

## Three Elementary Lemmas

### Lemma 1. De Moivre's Formula

For every integer $n \ge 1$ and every real number $\theta$,

$$
(\cos\theta + i\sin\theta)^n = \cos(n\theta) + i\sin(n\theta).
$$

**Verification.** The base case $n = 1$ is immediate. Assuming the identity holds for a given integer $n \ge 1$, the angle-addition formulas yield

$$
\begin{aligned}
(\cos\theta + i\sin\theta)^{n+1}
&= (\cos(n\theta) + i\sin(n\theta))(\cos\theta + i\sin\theta) \\
&= (\cos(n\theta)\cos\theta - \sin(n\theta)\sin\theta) + i(\sin(n\theta)\cos\theta + \cos(n\theta)\sin\theta) \\
&= \cos((n+1)\theta) + i\sin((n+1)\theta).
\end{aligned}
$$

By mathematical induction, the formula holds for all $n \ge 1$.

### Lemma 2. A Cotangent–Cosecant Sandwich

For every $\theta \in \left(0, \dfrac{\pi}{2}\right)$,

$$
\cot^2\theta < \frac{1}{\theta^2} < \csc^2\theta.
$$

**Verification.** On the unit circle, take $O=(0,0)$, $A=(1,0)$, and $P=(\cos\theta, \sin\theta)$, and let $T=(1, \tan\theta)$ be the intersection of ray $OP$ with the vertical line $x = 1$. For $0 < \theta < \dfrac{\pi}{2}$, we have the strict inclusions

$$
\triangle OAP \subsetneq (\text{circular sector } OAP) \subsetneq \triangle OAT.
$$

Comparing their areas gives

$$
\frac{1}{2}\sin\theta < \frac{1}{2}\theta < \frac{1}{2}\tan\theta,
$$

so $\sin\theta < \theta < \tan\theta$. Because all three quantities are positive, taking reciprocals reverses the inequalities to $\cot\theta < \dfrac{1}{\theta} < \csc\theta$, and squaring preserves them.

### Lemma 3. Sum of Roots (Vieta's Relation)

If a polynomial $p(x) = a_m x^m + a_{m-1} x^{m-1} + \cdots + a_0$ of degree $m \ge 1$ ($a_m \neq 0$) has $m$ distinct real roots $x_1, x_2, \dots, x_m$, repeated application of the factor theorem gives $p(x) = a_m(x - x_1)(x - x_2)\cdots(x - x_m)$. Comparing the coefficients of $x^{m-1}$ on both sides yields $a_{m-1} = -a_m(x_1 + x_2 + \cdots + x_m)$, hence

$$
\sum_{j=1}^{m} x_j = -\frac{a_{m-1}}{a_m}.
$$

---

## Complete Proof

{{< callout type="proof" title="Proof (Cauchy, 1821)" >}}

Fix any integer $m \ge 1$, and apply Lemma 1 together with the binomial theorem to the odd exponent $n = 2m + 1$:

$$
\cos((2m+1)\theta) + i\sin((2m+1)\theta)
= (\cos\theta + i\sin\theta)^{2m+1}
= \sum_{r=0}^{2m+1} \binom{2m+1}{r} i^r \cos^{2m+1-r}\theta \sin^r\theta.
$$

Equating imaginary parts picks out exactly the odd indices $r = 2k + 1$ ($k = 0, 1, \dots, m$). Since $i^{2k+1} = (-1)^k i$, we obtain

$$
\sin((2m+1)\theta) = \sum_{k=0}^{m} (-1)^k \binom{2m+1}{2k+1} \cos^{2m-2k}\theta \sin^{2k+1}\theta.
$$

For $\theta \in \left(0, \dfrac{\pi}{2}\right)$ we have $\sin\theta > 0$, so we may divide both sides by $\sin^{2m+1}\theta$. Since $2m - 2k = 2(m - k)$ and $(2k + 1) - (2m + 1) = -2(m - k)$, each term simplifies via $\dfrac{\cos^{2m-2k}\theta}{\sin^{2m-2k}\theta} = (\cot^2\theta)^{m-k}$:

$$
\frac{\sin((2m+1)\theta)}{\sin^{2m+1}\theta}
= \sum_{k=0}^{m} (-1)^k \binom{2m+1}{2k+1} (\cot^2\theta)^{m-k}.
$$

Define the degree-$m$ polynomial

$$
p_m(x) = \sum_{k=0}^{m} (-1)^k \binom{2m+1}{2k+1} x^{m-k}.
$$

Because $m \ge 1$, we have $2m + 1 \ge 3$, so both the $k = 0$ and $k = 1$ terms are present, with leading coefficient $a_m = \binom{2m+1}{1} = 2m + 1 > 0$ and next coefficient $a_{m-1} = -\binom{2m+1}{3}$.

For each $j = 1, 2, \dots, m$, set

$$
\theta_j = \frac{j\pi}{2m+1}, \qquad x_j = \cot^2\theta_j.
$$

Every $\theta_j$ satisfies $0 < \theta_j \le \dfrac{m\pi}{2m+1} < \dfrac{\pi}{2}$, so $\sin\theta_j > 0$, while $\sin((2m+1)\theta_j) = \sin(j\pi) = 0$. Plugging $\theta = \theta_j$ into the identity above yields

$$
p_m(x_j) = \frac{\sin(j\pi)}{\sin^{2m+1}\theta_j} = 0,
$$

so each $x_j$ is a root of $p_m(x)$.

On $\left(0, \dfrac{\pi}{2}\right)$, $\cos\theta$ is positive and strictly decreasing while $\sin\theta$ is positive and strictly increasing; therefore $\cot\theta = \dfrac{\cos\theta}{\sin\theta}$ is positive and strictly decreasing, and so is $\cot^2\theta$. Since $0 < \theta_1 < \theta_2 < \cdots < \theta_m < \dfrac{\pi}{2}$, we get

$$
x_1 > x_2 > \cdots > x_m > 0.
$$

Thus $x_1, \dots, x_m$ are $m$ pairwise distinct real roots of a degree-$m$ polynomial, so they are **all** the roots of $p_m(x)$. By Lemma 3,

$$
\sum_{j=1}^{m} \cot^2\left(\frac{j\pi}{2m+1}\right)
= -\frac{a_{m-1}}{a_m}
= \frac{\binom{2m+1}{3}}{\binom{2m+1}{1}}
= \frac{\dfrac{(2m+1)(2m)(2m-1)}{6}}{2m+1}
= \frac{m(2m-1)}{3}.
$$

Using the identity $\csc^2\theta = 1 + \cot^2\theta$ and summing over $j = 1, \dots, m$ gives

$$
\sum_{j=1}^{m} \csc^2\left(\frac{j\pi}{2m+1}\right)
= m + \frac{m(2m-1)}{3}
= \frac{2m(m+1)}{3}.
$$

Now apply Lemma 2 to each $\theta_j = \dfrac{j\pi}{2m+1}$ and sum from $j = 1$ to $m$:

$$
\sum_{j=1}^{m} \cot^2\left(\frac{j\pi}{2m+1}\right)
< \sum_{j=1}^{m} \frac{(2m+1)^2}{\pi^2 j^2}
< \sum_{j=1}^{m} \csc^2\left(\frac{j\pi}{2m+1}\right).
$$

Substituting the two closed forms we just computed yields

$$
\frac{m(2m-1)}{3}
< \frac{(2m+1)^2}{\pi^2} \sum_{j=1}^{m} \frac{1}{j^2}
< \frac{2m(m+1)}{3}.
$$

Multiplying through by $\dfrac{\pi^2}{(2m+1)^2} > 0$ and factoring out $\dfrac{\pi^2}{6}$, we find that for every integer $m \ge 1$,

$$
\frac{\pi^2}{6} \cdot \frac{2m(2m-1)}{(2m+1)^2}
< \sum_{j=1}^{m} \frac{1}{j^2}
< \frac{\pi^2}{6} \cdot \frac{4m(m+1)}{(2m+1)^2}.
$$

Dividing numerator and denominator by $m^2$ and letting $m \to \infty$,

$$
\lim_{m \to \infty} \frac{2m(2m-1)}{(2m+1)^2}
= \lim_{m \to \infty} \frac{4 - \frac{2}{m}}{\left(2 + \frac{1}{m}\right)^2}
= 1,
$$

$$
\lim_{m \to \infty} \frac{4m(m+1)}{(2m+1)^2}
= \lim_{m \to \infty} \frac{4 + \frac{4}{m}}{\left(2 + \frac{1}{m}\right)^2}
= 1.
$$

Both outer sequences converge to $\dfrac{\pi^2}{6}$. By the squeeze theorem, the partial sums $\sum_{j=1}^{m} \dfrac{1}{j^2}$ converge, and

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}. \qquad \blacksquare
$$

{{< /callout >}}

---

## Why This Proof Feels Like Magic

Most series evaluations first prove convergence separately and only then compute the limit. Cauchy's sandwich settles **both at once** using two finite trigonometric sums.

Geometrically, the angles $\theta_j = \dfrac{j\pi}{2m+1}$ carve the upper-right quarter of the unit circle into finer and finer slices. The reason $\pi^2$ quietly slips into $1 + \frac{1}{4} + \frac{1}{9} + \cdots$ is that the zeros of $\sin((2m+1)\theta)$ stand evenly spaced along the circle, and Vieta's formula adds up their inverse squares all at once.

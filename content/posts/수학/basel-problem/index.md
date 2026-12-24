---
title: "바젤 문제: 제곱수의 역수 합이 π²/6인 이유"
date: 2026-12-24T23:33:00+09:00
draft: false
categories: ["수학"]
tags: ["정수론", "해석학", "무한급수", "증명"]
math: true
mermaid: false
---

1, 2, 3, 4, … 같은 자연수를 제곱한 뒤 뒤집어 끝없이 더해 보자. 원도 없고, 각도도 없고, 회전도 없다. 순수하게 정수만으로 만든 덧셈이다. 그런데 그 합이 끝내 도착하는 곳에 뜬금없이 원주율 $\pi$가, 그것도 제곱을 달고 나타난다.

내가 수학에서 가장 아름답다고 생각하는 정리는 **바젤 문제(Basel Problem)**다. 오일러가 1734년에 처음 풀어냈지만, 오늘은 오일러의 대담한 무한곱 인수분해 대신 **오직 삼각함수·이항정리·근과 계수의 관계·샌드위치 정리만으로 단 한 걸음의 비약도 없이 완결되는** 코시(Cauchy)의 증명을 끝까지 따라가 보려 한다.

{{< callout type="theorem" title="바젤 문제 (Euler, 1734)" >}}
다음 무한급수는 수렴하며, 그 합은 $\dfrac{\pi^2}{6}$이다.
$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = 1 + \frac{1}{4} + \frac{1}{9} + \frac{1}{16} + \cdots = \frac{\pi^2}{6}
$$
{{< /callout >}}

---

## 증명에 앞서: 세 개의 작은 도구

증명은 세 개의 초등적인 보조정리를 준비하는 것에서 시작한다.

### 보조정리 1. 드 무아브르 정리

모든 자연수 $n \ge 1$과 실수 $\theta$에 대하여 다음이 성립한다.

$$
(\cos\theta + i\sin\theta)^n = \cos(n\theta) + i\sin(n\theta)
$$

**확인.** $n = 1$일 때는 자명하다. 어떤 자연수 $n$에서 성립한다고 가정하면, 삼각함수의 덧셈정리에 의해

$$
\begin{aligned}
(\cos\theta + i\sin\theta)^{n+1}
&= (\cos(n\theta) + i\sin(n\theta))(\cos\theta + i\sin\theta) \\
&= (\cos(n\theta)\cos\theta - \sin(n\theta)\sin\theta) + i(\sin(n\theta)\cos\theta + \cos(n\theta)\sin\theta) \\
&= \cos((n+1)\theta) + i\sin((n+1)\theta)
\end{aligned}
$$

이므로 수학적 귀납법에 의해 모든 자연수 $n \ge 1$에서 성립한다.

### 보조정리 2. $\cot^2\theta$와 $\csc^2\theta$ 사이의 부등식

모든 $\theta \in \left(0, \dfrac{\pi}{2}\right)$에 대하여 다음이 성립한다.

$$
\cot^2\theta < \frac{1}{\theta^2} < \csc^2\theta
$$

**확인.** 좌표평면의 단위원 위에 $O=(0,0)$, $A=(1,0)$, $P=(\cos\theta, \sin\theta)$를 잡고, 반직선 $OP$가 수직선 $x=1$과 만나는 점을 $T=(1, \tan\theta)$라 하자. $0 < \theta < \dfrac{\pi}{2}$일 때 세 도형은 진포함 관계

$$
\triangle OAP \subsetneq (\text{부채꼴 } OAP) \subsetneq \triangle OAT
$$

를 이룬다. 세 도형의 넓이를 각각 비교하면

$$
\frac{1}{2}\sin\theta < \frac{1}{2}\theta < \frac{1}{2}\tan\theta
$$

이고, $2$를 곱하면 $\sin\theta < \theta < \tan\theta$가 된다. 세 값 모두 양수이므로 역수를 취하면 부등호 방향이 뒤집혀 $\cot\theta < \dfrac{1}{\theta} < \csc\theta$가 되며, 다시 양수들끼리 제곱하면 원하는 부등식을 얻는다.

### 보조정리 3. 근의 합 (비에타 정리의 특수한 경우)

차수가 $m \ge 1$인 다항식 $p(x) = a_m x^m + a_{m-1} x^{m-1} + \cdots + a_0$ ($a_m \neq 0$)이 서로 다른 $m$개의 실근 $x_1, x_2, \dots, x_m$을 가지면, 대수학의 기본정리(또는 인수정리의 반복 적용)에 의해 $p(x) = a_m (x - x_1)(x - x_2)\cdots(x - x_m)$으로 인수분해된다. 우변을 전개하여 $x^{m-1}$의 계수를 비교하면 $a_{m-1} = -a_m(x_1 + x_2 + \cdots + x_m)$이므로

$$
\sum_{j=1}^{m} x_j = -\frac{a_{m-1}}{a_m}
$$

이다.

---

## 완전한 증명

{{< callout type="proof" title="증명 (Cauchy, 1821)" >}}

임의의 자연수 $m \ge 1$을 고정하고, 홀수 $n = 2m + 1$에 보조정리 1과 이항정리를 적용한다.

$$
\cos((2m+1)\theta) + i\sin((2m+1)\theta)
= (\cos\theta + i\sin\theta)^{2m+1}
= \sum_{r=0}^{2m+1} \binom{2m+1}{r} i^r \cos^{2m+1-r}\theta \sin^r\theta
$$

양변의 허수부를 비교하면, 허수항은 $r = 2k+1$ ($k = 0, 1, \dots, m$)인 홀수 번째 항뿐이고 $i^{2k+1} = (-1)^k i$이므로 다음 항등식을 얻는다.

$$
\sin((2m+1)\theta) = \sum_{k=0}^{m} (-1)^k \binom{2m+1}{2k+1} \cos^{2m-2k}\theta \sin^{2k+1}\theta
$$

이제 $\theta \in \left(0, \dfrac{\pi}{2}\right)$에서는 $\sin\theta > 0$이므로 양변을 $\sin^{2m+1}\theta$로 나눌 수 있다. 각 항에서 지수는 $(2m-2k) = 2(m-k)$이고 $(2k+1)-(2m+1) = -2(m-k)$이므로 $\dfrac{\cos^{2m-2k}\theta}{\sin^{2m-2k}\theta} = (\cot^2\theta)^{m-k}$가 된다.

$$
\frac{\sin((2m+1)\theta)}{\sin^{2m+1}\theta}
= \sum_{k=0}^{m} (-1)^k \binom{2m+1}{2k+1} (\cot^2\theta)^{m-k}
$$

이 식의 우변을 보고, 다음 $m$차 다항식 $p_m(x)$를 정의하자.

$$
p_m(x) = \sum_{k=0}^{m} (-1)^k \binom{2m+1}{2k+1} x^{m-k}
$$

$m \ge 1$이므로 $2m+1 \ge 3$이고, 최고차항($k=0$)의 계수는 $a_m = \binom{2m+1}{1} = 2m+1 > 0$, 바로 다음 항($k=1$)의 계수는 $a_{m-1} = -\binom{2m+1}{3}$이다.

이제 $j = 1, 2, \dots, m$에 대하여

$$
\theta_j = \frac{j\pi}{2m+1}, \qquad x_j = \cot^2\theta_j
$$

로 두자. 모든 $j \in \{1, \dots, m\}$에 대하여 $0 < \theta_j \le \dfrac{m\pi}{2m+1} < \dfrac{\pi}{2}$이므로 $\sin\theta_j > 0$이고, 동시에 $\sin((2m+1)\theta_j) = \sin(j\pi) = 0$이다. 따라서 위에서 얻은 항등식에 $\theta = \theta_j$를 대입하면

$$
p_m(x_j) = \frac{\sin(j\pi)}{\sin^{2m+1}\theta_j} = 0
$$

이 되어 $x_1, x_2, \dots, x_m$은 모두 $p_m(x)$의 실근이다.

또한 구간 $\left(0, \dfrac{\pi}{2}\right)$에서 $\cos\theta$는 양수이면서 순감소하고 $\sin\theta$는 양수이면서 순증가하므로, $\cot\theta = \dfrac{\cos\theta}{\sin\theta}$는 양수이며 순감소한다. 양수 위에서 제곱함수는 순증가하므로 $\cot^2\theta$ 역시 $\left(0, \dfrac{\pi}{2}\right)$에서 순감소한다. 그런데 $0 < \theta_1 < \theta_2 < \cdots < \theta_m < \dfrac{\pi}{2}$이므로

$$
x_1 > x_2 > \cdots > x_m > 0
$$

이고, $x_1, \dots, x_m$은 서로 다른 $m$개의 근이다. $p_m(x)$가 정확히 $m$차 다항식이므로 이 $m$개는 $p_m(x)$의 **모든** 근이다.

따라서 보조정리 3에 의해 다음 정확한 합을 얻는다.

$$
\sum_{j=1}^{m} \cot^2\left(\frac{j\pi}{2m+1}\right)
= -\frac{a_{m-1}}{a_m}
= \frac{\binom{2m+1}{3}}{\binom{2m+1}{1}}
= \frac{\dfrac{(2m+1)(2m)(2m-1)}{6}}{2m+1}
= \frac{m(2m-1)}{3}
$$

여기에 삼각함수 항등식 $\csc^2\theta = 1 + \cot^2\theta$를 적용해 $j = 1, \dots, m$까지 더하면

$$
\sum_{j=1}^{m} \csc^2\left(\frac{j\pi}{2m+1}\right)
= m + \frac{m(2m-1)}{3}
= \frac{2m(m+1)}{3}
$$

을 얻는다.

이제 보조정리 2의 부등식 $\cot^2\theta_j < \dfrac{1}{\theta_j^2} < \csc^2\theta_j$를 $j = 1, 2, \dots, m$에 대하여 모두 더하자.

$$
\sum_{j=1}^{m} \cot^2\left(\frac{j\pi}{2m+1}\right)
< \sum_{j=1}^{m} \frac{(2m+1)^2}{\pi^2 j^2}
< \sum_{j=1}^{m} \csc^2\left(\frac{j\pi}{2m+1}\right)
$$

방금 구한 두 합을 양 끝에 대입하면

$$
\frac{m(2m-1)}{3}
< \frac{(2m+1)^2}{\pi^2} \sum_{j=1}^{m} \frac{1}{j^2}
< \frac{2m(m+1)}{3}
$$

이다. 양변에 양수 $\dfrac{\pi^2}{(2m+1)^2}$를 곱하고 $\dfrac{\pi^2}{6}$으로 묶어 정리하면, 모든 자연수 $m \ge 1$에 대하여 다음 부등식이 성립한다.

$$
\frac{\pi^2}{6} \cdot \frac{2m(2m-1)}{(2m+1)^2}
< \sum_{j=1}^{m} \frac{1}{j^2}
< \frac{\pi^2}{6} \cdot \frac{4m(m+1)}{(2m+1)^2}
$$

분모와 분자를 $m^2$으로 나누어 $m \to \infty$의 극한을 취하면

$$
\lim_{m \to \infty} \frac{2m(2m-1)}{(2m+1)^2}
= \lim_{m \to \infty} \frac{4 - \frac{2}{m}}{\left(2 + \frac{1}{m}\right)^2}
= \frac{4}{4} = 1,
$$

$$
\lim_{m \to \infty} \frac{4m(m+1)}{(2m+1)^2}
= \lim_{m \to \infty} \frac{4 + \frac{4}{m}}{\left(2 + \frac{1}{m}\right)^2}
= \frac{4}{4} = 1
$$

이므로, 왼쪽과 오른쪽 수열이 모두 $\dfrac{\pi^2}{6}$으로 수렴한다. 따라서 샌드위치 정리에 의해 부분합 $\sum_{j=1}^{m} \dfrac{1}{j^2}$는 수렴하며, 그 극한은 정확히 다음과 같다.

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6} \qquad \blacksquare
$$

{{< /callout >}}

---

## 왜 이 증명이 아름다운가

대부분의 무한급수 증명은 먼저 급수가 수렴함을 따로 보인 뒤 값을 구한다. 하지만 코시의 증명에서는 양끝의 두 유한 삼각합이 **수렴과 값 계산을 단 한 번의 샌드위치로 동시에 끝낸다.**

그리고 $\sum_{j=1}^{m} \cot^2\left(\dfrac{j\pi}{2m+1}\right)$와 $\sum_{j=1}^{m} \csc^2\left(\dfrac{j\pi}{2m+1}\right)$라는 두 합은 $m$이 커질수록 기하학적으로 원 위를 잘게 쪼개고 있다. 처음에는 원이 전혀 없었던 $1 + \frac{1}{4} + \frac{1}{9} + \cdots$에 $\pi^2$이 스며드는 비밀은, 결국 $\sin((2m+1)\theta)$의 영점들이 $\dfrac{\pi}{2m+1}$ 간격으로 줄지어 서 있기 때문이다.

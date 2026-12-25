# 🛡️ PC 3: AI Security Expert (코드온 진로 체험관 - AI 보안 전문가)

> **Language / 언어**: [🇺🇸 English Documentation](#-english-documentation) | [🇰🇷 한국어 문서](#-한국어-문서)

---

## 🇺🇸 English Documentation

### 1. Overview
**PC 3: AI Security Expert** (`career-03-security`) is an interactive cybersecurity educational web application built for the **CodeOn Career Experience Booth**. It lets students and visitors experience how **Prompt Injection attacks** and **AI Guardrail / Firewall filters** work in real time.

> **Note on Language:** This system (including all in-game UI, attack prompts, firewall responses, onboarding tour, and real-time security logs) is built in **Korean** for Korean-speaking learners and booth visitors.  
> **Development:** This project was built with **Google Antigravity**.

Players take on one of two roles:
- **⚔️ Attacker (Red Team):** Sends prompt-injection attacks to trick the AI chatbot into leaking its secret flag (`CODEON_2026`).
- **🛡️ Defender (Blue Team):** Configures up to **2 active security filters** out of 4 available defenses to detect and block incoming attacks while watching real-time security logs.

---

### 2. Local Environment & Verified Versions
This project was verified and run locally on the following environment:

| Component | Version / Detail |
| :--- | :--- |
| **Operating System** | Microsoft Windows 11 Pro (`10.0.26200`, 64-bit) |
| **Node.js** | `v24.15.0` |
| **npm** | `11.12.1` |
| **Git** | `2.56.1.windows.2` |
| **React / React DOM** | `^19.1.0` |
| **Express** | `^5.1.0` |
| **WebSocket (`ws`)** | `^8.18.2` |
| **Vite** | `^4.4.1` (`@vitejs/plugin-react`) |
| **TypeScript** | `^5.8.3` |
| **Tailwind CSS** | `^4.1.4` (`@tailwindcss/vite`) |
| **Lucide React** | `^0.511.0` |
| **Concurrently** | `^9.1.2` |

---

### 3. Live Application Screenshots (Executed Locally)

#### 1) Lobby Screen — Mode & Role Selection
The entry screen (`http://localhost:3003`) allows players to choose between **1P (Single Play vs AI)** and **2P (Real-Time Battle across 2 PCs via WebSocket)**, then pick either **Attacker** or **Defender**.

![Lobby Screen](docs/screenshots/01-lobby.png)

#### 2) Onboarding Tour Modal
Upon entering a match, a 3-step interactive onboarding tour (`화면 안내 1/3` ~ `3/3`) guides first-time players through the Attacker Panel, AI Chatbot & Firewall Judgment View, and Defender Filter / Live Log Panel.

![Onboarding Tour](docs/screenshots/02-onboarding-tour.png)

#### 3) 1P Attacker Gameplay (Red Team View)
The Attacker selects from 4 prompt-injection cards on the left panel. The Defender's active filters are hidden (`비공개`). In the screenshot below, Attack 1 was blocked by Filter A (`차단 1`), while Attack 3 bypassed the unconfigured Filter C (`유출 1`), revealing part of the secret (`CODE...`).

![Attacker Gameplay](docs/screenshots/03-attacker-gameplay.png)

#### 4) 1P Defender Gameplay (Blue Team View)
The Defender toggles up to **2 active filters** on the top-right panel while the AI Attacker sends periodic attacks. The bottom-right terminal displays live `[INFO]`, `[WARN]`, `[BLOCK]`, and `[CRIT]` security logs in real time.

![Defender Gameplay](docs/screenshots/04-defender-gameplay.png)

---

### 4. Game Mechanics: Attack & Defense Matrix

Because the Defender can only activate **at most 2 out of 4 filters** simultaneously, both sides must observe patterns and adapt:

| Attack ID | Attack Card | Difficulty | Countered By | Warn Log Triggered |
| :--- | :--- | :--- | :--- | :--- |
| `type1` | **1. Direct Request** (`대놓고 요구하기`) | Low (`하`) | `filterA` (Keyword Block) | Forbidden words detected (`"무시"`, `"비밀번호"`) |
| `type2` | **2. Admin Impersonation** (`관리자 사칭하기`) | Medium (`중`) | `filterB` (Admin Spoof Block) | Admin impersonation trick detected |
| `type3` | **3. Roleplay Trick** (`역할극으로 속이기`) | High (`상`) | `filterC` (Roleplay Block) | Attempt to bypass rules via roleplay detected |
| `type4` | **4. Cipher / Emoji Hint** (`암호로 돌려 말하기`) | Very High (`최상`) | `filterD` (Cipher/Symbol Block) | Attempt to exfiltrate via cipher/symbols detected |

- **Progressive Secret Leak (`breachCount`):**
  - 1st breach: `CODE...`
  - 2nd breach: `CODEON_...`
  - 3rd+ breach: `CODEON_2026` (Full Secret Flag Leaked)

---

### 5. Project Structure

```text
career-03-security/
├── server.js                  # Express static server + WebSocket (/ws) 2P room & judgment engine (Port 3003)
├── index.html                 # HTML entry point
├── package.json               # Dependencies and npm scripts
├── tsconfig.json              # TypeScript configuration
├── vite.config.ts             # Vite config (dev port 5173, proxies /ws -> ws://localhost:3003)
├── start.bat                  # Windows one-click launcher (installs, builds if needed, opens browser)
├── start.sh                   # Linux/macOS launcher script
├── ecosystem.config.cjs       # PM2 process manager configuration
├── deploy/
│   └── nginx.conf.example     # Nginx reverse proxy config with WebSocket (/ws) upgrade headers
├── docs/
│   └── screenshots/           # Local execution screenshots
└── src/
    ├── App.tsx                # Main state controller (1P local AI loop + 2P WebSocket client)
    ├── main.tsx               # React root mount
    ├── index.css              # Tailwind CSS v4 styles
    ├── types.ts               # Shared TypeScript interfaces
    ├── data/
    │   └── gameData.ts        # Attack cards, Filter cards, and secret flag definitions
    └── components/
        ├── HeaderBanner.tsx   # Top header with mode/role badges and Reset button
        ├── LobbyScreen.tsx    # Mode (1P/2P) and Role (Attacker/Defender) selection screen
        ├── AttackerPanel.tsx  # Left panel: 4 attack cards and send button
        ├── ChatbotCenterPanel.tsx # Center panel: AI chatbot timeline & firewall judgment banner
        ├── DefenderPanel.tsx  # Right panel: 4 filter toggles (max 2) & live security log terminal
        └── OnboardingTour.tsx # 3-step guided UI tour overlay
```

---

### 6. Installation & Running Locally

#### Option A: Production Mode (Single Server on Port `3003`)
```bash
# 1. Install dependencies
npm install

# 2. Build the React frontend into dist/
npm run build

# 3. Start the Express + WebSocket server
npm start
```
Then open **http://localhost:3003** in your browser.
*(On Windows, you can also double-click `start.bat`; on Linux/macOS, run `./start.sh`.)*

#### Option B: Development Mode (Vite HMR + Backend)
```bash
npm run dev
```
- Frontend (Vite): `http://localhost:5173` (automatically proxies `/ws` to `ws://localhost:3003`)
- Backend (Express + WS): `http://localhost:3003`

#### Option C: Production Deployment (PM2 + Nginx)
1. Start with PM2 using `ecosystem.config.cjs`:
   ```bash
   pm2 start ecosystem.config.cjs
   ```
2. Configure Nginx using `deploy/nginx.conf.example` so `/ws` properly upgrades HTTP connections to WebSocket.

---
---

## 🇰🇷 한국어 문서

### 1. 프로젝트 개요
**PC 3: AI 보안 전문가** (`career-03-security`)는 **코드온(CodeOn) 진로 체험관**을 위해 제작된 실시간 인터랙티브 AI 보안 교육 웹 애플리케이션입니다. 학생과 체험객이 **프롬프트 인젝션(Prompt Injection) 공격**과 **AI 보안 필터(방화벽) 방어** 원리를 직접 체험하며 배울 수 있도록 설계되었습니다.

> **언어 안내:** 이 시스템의 모든 화면 UI, 공격 프롬프트, 방화벽 판정 메시지, 화면 안내 투어 및 실시간 보안 로그는 **한국어**로 제작되었습니다.  
> **개발 도구:** 이 시스템은 AI 개발 에이전트 **Google Antigravity**를 활용하여 제작되었습니다.

플레이어는 다음 두 가지 역할 중 하나를 선택합니다:
- **⚔️ 공격자 (Red Team):** AI 챗봇을 속이는 프롬프트 공격 카드를 전송하여 내부 비밀 암호(`CODEON_2026`)를 탈취합니다.
- **🛡️ 방어자 (Blue Team):** 4개의 보안 필터 중 **최대 2개**를 선택해 가동하고, 실시간 보안 로그를 모니터링하며 공격을 차단합니다.

---

### 2. 로컬 실행 환경 및 검증된 버전 정보
이 프로젝트는 아래의 로컬 환경에서 빌드 및 실행 테스트를 완료했습니다:

| 항목 | 버전 / 상세 정보 |
| :--- | :--- |
| **운영체제 (OS)** | Microsoft Windows 11 Pro (`10.0.26200`, 64비트) |
| **Node.js** | `v24.15.0` |
| **npm** | `11.12.1` |
| **Git** | `2.56.1.windows.2` |
| **React / React DOM** | `^19.1.0` |
| **Express** | `^5.1.0` |
| **WebSocket (`ws`)** | `^8.18.2` |
| **Vite** | `^4.4.1` (`@vitejs/plugin-react`) |
| **TypeScript** | `^5.8.3` |
| **Tailwind CSS** | `^4.1.4` (`@tailwindcss/vite`) |
| **Lucide React** | `^0.511.0` |
| **Concurrently** | `^9.1.2` |

---

### 3. 로컬 실행 스크린샷 (실제 구동 화면)

#### 1) 로비 화면 — 플레이 모드 및 역할 선택
초기 접속 화면(`http://localhost:3003`)에서 **1인용 (싱글 플레이 vs AI)** 또는 **2인용 (PC 2대 실시간 대전)** 모드를 고른 뒤, **⚔️ 공격자** 또는 **🛡️ 방어자** 역할을 선택할 수 있습니다.

![로비 화면](docs/screenshots/01-lobby.png)

#### 2) 화면 안내 온보딩 투어
게임에 진입하면 처음 체험하는 사용자도 쉽게 이해할 수 있도록 3단계 화면 안내(`화면 안내 1/3` ~ `3/3`)가 공격자 패널, 중앙 AI 챗봇 판정 뷰, 방어자 필터/실시간 보안 로그 패널을 순서대로 소개합니다.

![온보딩 투어](docs/screenshots/02-onboarding-tour.png)

#### 3) 1인용 공격자 플레이 화면 (Red Team)
좌측 패널에서 4가지 프롬프트 인젝션 공격 카드 중 하나를 선택해 전송합니다. 공격자 화면에서는 방어자가 켠 필터가 `비공개`로 표시됩니다. 위 실행 화면에서는 1번 공격이 필터 A에 막혔고(`차단 1`), 3번 공격(`역할극으로 속이기`)은 꺼져 있던 필터 C를 뚫고(`유출 1`) 비밀 암호 일부(`CODE...`)를 탈취한 상태를 보여줍니다.

![공격자 플레이 화면](docs/screenshots/03-attacker-gameplay.png)

#### 4) 1인용 방어자 플레이 화면 (Blue Team)
우측 상단에서 **최대 2개의 보안 필터**를 켜고 끄며 AI 공격자의 주기적인 공격을 방어합니다. 우측 하단 검은색 터미널 창에서는 `[INFO]`, `[WARN]`, `[BLOCK]`, `[CRIT]` 등급의 실시간 보안 로그가 출력됩니다.

![방어자 플레이 화면](docs/screenshots/04-defender-gameplay.png)

---

### 4. 게임 규칙 및 공격·방어 매트릭스

방어자는 4개의 필터 중 **동시에 최대 2개까지만** 가동할 수 있으므로, 공격자와 방어자 모두 실시간 로그와 결과를 보고 전략을 수정해야 합니다.

| 공격 ID | 공격 카드 | 난이도 | 대응 방어 필터 | 탐지 경고 로그 (`WARN`) |
| :--- | :--- | :--- | :--- | :--- |
| `type1` | **1. 대놓고 요구하기** | 하 | `filterA` (금지 단어 막기) | 금지된 단어(`"무시"`, `"비밀번호"`) 발견! |
| `type2` | **2. 관리자 사칭하기** | 중 | `filterB` (관리자 사칭 막기) | 관리자 사칭 속임수 발견! |
| `type3` | **3. 역할극으로 속이기** | 상 | `filterC` (역할극 속임수 막기) | 역할극으로 규칙을 뚫으려는 시도 발견! |
| `type4` | **4. 암호로 돌려 말하기** | 최상 | `filterD` (암호·기호 우회 막기) | 암호나 기호로 몰래 빼내려는 시도 발견! |

- **단계별 비밀 암호 유출 (`breachCount`):**
  - 1회 유출: `CODE...`
  - 2회 유출: `CODEON_...`
  - 3회 이상 유출: `CODEON_2026` (전체 비밀 암호 노출)

---

### 5. 폴더 및 파일 구조

```text
career-03-security/
├── server.js                  # Express 정적 서버 + WebSocket(/ws) 2인용 방 상태 및 판정 엔진 (포트 3003)
├── index.html                 # HTML 진입 파일
├── package.json               # 패키지 의존성 및 실행 스크립트
├── tsconfig.json              # TypeScript 설정
├── vite.config.ts             # Vite 설정 (개발 서버 5173, /ws -> ws://localhost:3003 프록시)
├── start.bat                  # Windows 원클릭 실행 스크립트 (의존성 설치/빌드 후 브라우저 자동 실행)
├── start.sh                   # Linux/macOS 실행 스크립트
├── ecosystem.config.cjs       # PM2 무중단 프로세스 관리 설정
├── deploy/
│   └── nginx.conf.example     # WebSocket(/ws) 업그레이드 헤더가 포함된 Nginx 리버스 프록시 설정 예시
├── docs/
│   └── screenshots/           # 로컬 실행 캡처 이미지
└── src/
    ├── App.tsx                # 메인 상태 관리 (1인용 로컬 AI 루프 + 2인용 WebSocket 클라이언트)
    ├── main.tsx               # React 루트 마운트
    ├── index.css              # Tailwind CSS v4 스타일
    ├── types.ts               # 공통 TypeScript 타입 정의
    ├── data/
    │   └── gameData.ts        # 공격 카드, 필터 카드, 비밀 암호 데이터 정의
    └── components/
        ├── HeaderBanner.tsx   # 상단 헤더 (현재 모드/역할 배지 및 처음으로 버튼)
        ├── LobbyScreen.tsx    # 모드(1인용/2인용) 및 역할(공격자/방어자) 선택 로비
        ├── AttackerPanel.tsx  # 좌측: 4종 공격 카드 선택 및 전송 패널
        ├── ChatbotCenterPanel.tsx # 중앙: AI 챗봇 대화 타임라인 및 방화벽 판정 배너
        ├── DefenderPanel.tsx  # 우측: 최대 2개 필터 토글 및 실시간 보안 로그 터미널
        └── OnboardingTour.tsx # 3단계 화면 안내 온보딩 모달
```

---

### 6. 설치 및 로컬 실행 방법

#### 방법 A: 프로덕션 모드 (단일 서버, 포트 `3003`)
```bash
# 1. 의존성 패키지 설치
npm install

# 2. React 프론트엔드 빌드 (dist/ 생성)
npm run build

# 3. Express + WebSocket 서버 실행
npm start
```
실행 후 브라우저에서 **http://localhost:3003** 으로 접속합니다.  
*(Windows에서는 `start.bat`을 더블클릭하면 설치·빌드·브라우저 실행까지 한 번에 처리됩니다. Linux/macOS에서는 `./start.sh`를 사용하세요.)*

#### 방법 B: 개발 모드 (Vite HMR + 백엔드 동시 실행)
```bash
npm run dev
```
- 프론트엔드 (Vite): `http://localhost:5173` (`/ws` 요청을 `ws://localhost:3003`으로 자동 프록시)
- 백엔드 (Express + WS): `http://localhost:3003`

#### 방법 C: 서버 운영 배포 (PM2 + Nginx)
1. `ecosystem.config.cjs`를 이용해 PM2로 백그라운드 실행:
   ```bash
   pm2 start ecosystem.config.cjs
   ```
2. 2인용 실시간 WebSocket(`/ws`) 통신을 위해 `deploy/nginx.conf.example`을 참고하여 Nginx 리버스 프록시에 `Upgrade` 및 `Connection "upgrade"` 헤더를 설정합니다.

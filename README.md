
<div align="center">

# 🌍 POTTAL AI

### Intelligence at the service of communities

**AI-Powered Association Management Platform — Frontend**

[![Live Demo](https://img.shields.io/badge/Live_Demo-POTTAL_AI-6366F1?style=for-the-badge&logo=vercel)](https://pottalai.vercel.app)
[![Backend](https://img.shields.io/badge/Backend-Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://github.com/Adiallo1404/GestionAssociations/tree/v3)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Alassane_Diallo-0077B5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/alassane-diallo-dev)

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Keycloak](https://img.shields.io/badge/Keycloak-4D4D4D?style=flat-square&logo=keycloak)
![AI](https://img.shields.io/badge/AI-Spring_AI_%26_Groq-0891B2?style=flat-square)
![Version](https://img.shields.io/badge/Version-3.0-8B5CF6?style=flat-square)
![Status](https://img.shields.io/badge/Status-Deployed-success?style=flat-square)

---

**Manage. Connect. Analyze. Empower.**

[Live Application](https://pottalai.vercel.app) •
[Backend Repository](https://github.com/Adiallo1404/GestionAssociations/tree/v3) •
[API Documentation](https://gestionassociations.onrender.com/swagger-ui/index.html)

</div>

---

## 📖 About the Project

**POTTAL AI** is a modern, full-stack platform designed to transform the management of associations, communities and non-profit organizations through digital innovation and artificial intelligence.

The application provides a centralized workspace for managing members, contributions, payments, projects, documents, governance and communication.

Version 3 introduces an integrated AI assistant, multi-currency financial management, consolidated reporting and a redesigned dashboard.

The frontend is built with React, TypeScript and Vite, connected to a secure Spring Boot backend powered by Spring AI, PostgreSQL and Keycloak.

---

## 🌐 Live Deployment

| Component | Technology | Access |
|---|---|---|
| Web Application | React / Vercel | [Open POTTAL AI](https://pottalai.vercel.app) |
| Backend API | Spring Boot / Render | [Backend API](https://gestionassociations.onrender.com) |
| Identity Provider | Keycloak | [Identity Server](https://gestassoc-keycloak-v2.onrender.com) |
| API Documentation | Swagger / OpenAPI | [Swagger UI](https://gestionassociations.onrender.com/swagger-ui/index.html) |
| Database | PostgreSQL / Neon | Managed cloud database |
| AI Inference | Groq | Server-side integration |

> Authentication is required to access protected application features. Free-tier cloud infrastructure may introduce initial cold-start delays.

---

## ✨ What's New in Version 3

| Feature | Description |
|---|---|
| 🤖 POTTAL AI Assistant | Integrated conversational AI interface |
| ⚡ SSE Streaming | Progressive AI response delivery |
| 💬 Conversation History | Persistent conversations and contextual interactions |
| 🎨 Modern Dashboard | Redesigned interface and navigation |
| 💱 Multi-Currency Finance | Payment tracking and currency conversion |
| 🌍 Association Hierarchy | Parent-child organizational structures |
| 📊 Consolidated Reporting | Financial overview across authorized associations |
| 📄 Document Export | PDF and Excel financial reporting |
| 🛡️ Permission-Aware Interface | Role-based access to application features |
| 📱 Responsive Design | Layouts designed for desktop, tablet and mobile browsers |

---

## 🤖 Integrated AI Assistant

POTTAL AI provides a dedicated conversational interface connected to an intelligent backend agent.

Unlike a standalone chatbot, the assistant can interact with authorized business services and retrieve contextual association information.

### User Experience

- Dedicated AI workspace
- Floating AI access button
- Suggested questions
- Persistent conversation history
- Context-aware conversations
- Progressive response rendering
- Markdown response formatting
- Keyboard-based message submission
- Loading and error states
- Association-specific conversations
- Role-aware capabilities
- Confirmation interface for sensitive actions

### Example Questions

```text
Introduce my association and summarize its activities.

Analyze my personal contributions.

What are my personal statistics?

Provide a financial overview of my association.

Identify projects with potential budget risks.

Summarize the financial situation of my association.
```

Available information depends on the authenticated user's permissions.

### AI Conversation Architecture

```mermaid
flowchart TD
    U[Authenticated User] --> UI[POTTAL AI Interface]
    UI --> C[Conversation Management]
    C --> API[Authenticated API Request]
    API --> B[Spring Boot Backend]
    B --> A[AI Agent Orchestrator]

    A --> M[Conversation Memory]
    A --> R[AI Provider Router]
    R --> G[Groq LLM]

    A --> T[Authorized Business Tools]
    T --> DB[(PostgreSQL)]

    A --> SSE[SSE Response Stream]
    SSE --> UI

    classDef frontend fill:#4338ca,color:#fff,stroke:#6366f1
    classDef backend fill:#166534,color:#fff,stroke:#22c55e
    classDef ai fill:#0e7490,color:#fff,stroke:#06b6d4
    classDef data fill:#334155,color:#fff,stroke:#64748b

    class UI,C,API frontend
    class B backend
    class A,R,G,T,SSE ai
    class DB,M data
```

### Streaming Experience

The frontend consumes Server-Sent Events from the backend to display supported AI responses progressively.

The AI workflow also supports tool execution, conversation persistence and final response metadata.

AI provider credentials and business authorization remain exclusively on the backend.

Sensitive AI action execution is currently disabled in production.

---

## 📊 Modern Dashboard

The dashboard provides a centralized overview of association activities and operational indicators.

### Dashboard Capabilities

- Association statistics
- User statistics
- Member statistics
- Contribution tracking
- Project monitoring
- Assigned roles
- Financial overview
- Budget alerts
- Financial risk indicators
- Quick access to application modules
- Integrated POTTAL AI access

The interface adapts available features to the authenticated user's role and permissions.

---

## 💱 Multi-Currency Financial Management

POTTAL AI introduces financial management capabilities designed for associations operating across different currencies.

### Financial Features

- Association reference currency configuration
- Contribution management
- Payment recording
- Payment history
- Exchange rate management
- Currency conversion
- Transfer fee tracking
- Net payment amounts
- Association-level financial summaries
- Consolidated financial reporting
- PDF export
- Excel export

### Financial Reporting Workflow

```mermaid
flowchart LR
    A[Select Association] --> B[Reporting Scope]
    B --> C[Association View]
    B --> D[Consolidated View]

    C --> E[Financial API]
    D --> E

    E --> F[Financial Summary]
    F --> G[Dashboard]
    F --> H[PDF Export]
    F --> I[Excel Export]

    classDef primary fill:#4338ca,color:#fff,stroke:#6366f1
    classDef finance fill:#047857,color:#fff,stroke:#10b981

    class A,B,C,D primary
    class E,F,G,H,I finance
```

Financial reporting requires a configured association reference currency and appropriate access permissions.

---

## 🏢 Application Modules

| Module | Responsibilities |
|---|---|
| Dashboard | Statistics, financial overview and alerts |
| POTTAL AI | Intelligent conversational assistance |
| Associations | Organizational information and hierarchy |
| Members | Member management and history |
| Contributions | Contribution configuration and tracking |
| Payments | Financial transactions and payment history |
| Exchange Rates | Currency conversion configuration |
| Governance | Bureau management and responsibilities |
| Projects | Project management and budget monitoring |
| Communication | Email and notifications |
| Documents | Document management and sharing |
| Administration | Users, roles and permissions |
| User Profile | Personal information and account access |

---

## 🛠️ Technology Stack

<div align="center">

<img src="https://skillicons.dev/icons?i=react,ts,vite,html,css,js,npm,git,github,vercel" />

</div>

| Category | Technologies |
|---|---|
| Frontend Framework | React 19 |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Routing | React Router DOM |
| HTTP Communication | Axios, Fetch API |
| Data Fetching | TanStack Query |
| Charts & Visualization | Chart.js |
| Notifications | React Toastify |
| PDF Generation | jsPDF |
| Reporting | PDF and Excel export |
| Real-Time Communication | Server-Sent Events (SSE) |
| Authentication | Keycloak JS |
| Security Protocols | OAuth2, OpenID Connect, JWT |
| Styling | CSS, responsive layouts |
| Version Control | Git, GitHub |
| Deployment | Vercel |

### Connected Backend Technologies

<div align="center">

<img src="https://skillicons.dev/icons?i=java,spring,postgres,docker,maven" />

</div>

- Java 17
- Spring Boot 3.5
- Spring AI
- Spring Security
- PostgreSQL
- Keycloak
- Groq
- Docker

---

## 🏗️ System Architecture

The frontend follows a modular architecture with centralized API communication, reusable components and dedicated business pages.

```mermaid
flowchart TB
    U[Users] --> F[React Application]

    F --> R[React Router]
    F --> AUTH[Authentication Context]
    F --> UI[Reusable UI Components]

    R --> P[Business Pages]
    P --> H[Custom Hooks]
    H --> S[API Service Layer]

    AUTH <-->|OpenID Connect| KC[Keycloak]
    AUTH --> S

    S -->|HTTPS / JWT / REST| B[Spring Boot API]
    S -->|SSE| AI[AI Chat API]

    B --> DB[(PostgreSQL / Neon)]
    AI --> AGENT[Spring AI Agent]
    AGENT --> G[Groq]

    classDef frontend fill:#4338ca,color:#fff,stroke:#6366f1
    classDef backend fill:#166534,color:#fff,stroke:#22c55e
    classDef ai fill:#0e7490,color:#fff,stroke:#06b6d4
    classDef external fill:#334155,color:#fff,stroke:#64748b

    class F,R,AUTH,UI,P,H,S frontend
    class B backend
    class AI,AGENT,G ai
    class KC,DB external
```

### Frontend Design Principles

- Component-based architecture
- Separation of concerns
- Reusable interface components
- Centralized API abstraction
- Type-safe data contracts
- Authentication context management
- Role-aware navigation
- Custom React hooks
- Responsive layouts
- Feature-oriented organization

---

## 🔐 Authentication & Authorization

Authentication is centralized through Keycloak using OAuth2 and OpenID Connect.

The frontend uses a dedicated public Keycloak client and attaches JWT access tokens to authenticated backend requests.

The backend independently validates tokens and enforces business-level permissions.

### Authentication Workflow

```mermaid
sequenceDiagram
    actor User
    participant React as React Frontend
    participant KC as Keycloak
    participant API as Spring Boot API

    User->>React: Access application
    React->>KC: Authentication request
    KC->>User: Login interface
    User->>KC: Authenticate
    KC-->>React: Authorization code
    React->>KC: Token exchange with PKCE
    KC-->>React: Access token
    React->>API: Request with Bearer token
    API->>API: Validate JWT and permissions
    API-->>React: Authorized response
    React-->>User: Display application data
```

### Supported Roles

| Role | Access Scope |
|---|---|
| `SUPER_ADMIN` | Platform-wide administration |
| `ADMIN` | Authorized association administration |
| `USER` | Personal and permitted association features |

### Security Features

- Centralized identity management
- OAuth2 / OpenID Connect
- Authorization Code Flow with PKCE
- JWT-based API authentication
- Automatic token refresh
- Protected application routes
- Role-aware navigation
- Association-scoped authorization
- Backend-enforced business permissions
- Separation of public and confidential clients
- Server-side AI provider credentials

Frontend route protection improves the user experience, while the backend remains the authoritative security boundary.

---

## 📂 Project Structure

```text
gestion-associations-front/
├── public/
│   ├── assistant.svg
│   └── pottal-community.webp
├── src/
│   ├── api/
│   │   ├── axiosConfig.ts
│   │   ├── financialService.ts
│   │   └── keycloak.ts
│   ├── assets/
│   ├── components/
│   │   └── layout/
│   │       ├── Sidebar.tsx
│   │       └── Sidebar.css
│   ├── context/
│   ├── hooks/
│   │   └── useFinancialAssociations.ts
│   ├── pages/
│   │   ├── AiPage.tsx
│   │   ├── FinancialPage.tsx
│   │   ├── ExchangeRatePage.tsx
│   │   ├── finance.css
│   │   └── pottal.css
│   ├── types/
│   │   └── financial.ts
│   ├── utils/
│   │   └── finance.ts
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── package.json
├── vite.config.ts
└── README.md
```

Simplified structure highlighting the main frontend components and Version 3 additions.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22 LTS
- npm
- Git
- A running Spring Boot backend
- A configured Keycloak instance

### 1. Clone the Repository

```bash
git clone --branch v3 https://github.com/Adiallo1404/gestion-associations-front.git

cd gestion-associations-front
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a local `.env` file using `.env.example` as a reference.

```dotenv
VITE_API_URL=http://localhost:8082

VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=gestassoc
VITE_KEYCLOAK_CLIENT_ID=gestassoc-front
```

For a production-connected environment:

```dotenv
VITE_API_URL=https://gestionassociations.onrender.com

VITE_KEYCLOAK_URL=https://gestassoc-keycloak-v2.onrender.com
VITE_KEYCLOAK_REALM=gestassoc
VITE_KEYCLOAK_CLIENT_ID=gestassoc-front
```

> Variables prefixed with `VITE_` are exposed to the browser. Never include database credentials, AI API keys or confidential client secrets in frontend environment variables.

### 4. Start the Development Server

```bash
npm run dev
```

Application URL:

```text
http://localhost:5173
```

### 5. Build for Production

```bash
npm run build
```

The production build is generated in:

```text
dist/
```

### 6. Preview the Production Build

```bash
npm run preview
```

---

## ☁️ Cloud Deployment

The application is deployed through Vercel and connected to a cloud-hosted backend and identity provider.

```mermaid
flowchart LR
    U[Desktop / Mobile Browser] --> V[Vercel Frontend]

    V <-->|Authentication| K[Keycloak on Render]
    V -->|REST / JWT / SSE| R[Spring Boot on Render]

    R --> N[(Neon PostgreSQL)]
    R --> G[Groq AI]
    R --> B[Brevo Email]

    classDef frontend fill:#4338ca,color:#fff,stroke:#6366f1
    classDef backend fill:#166534,color:#fff,stroke:#22c55e
    classDef ai fill:#0e7490,color:#fff,stroke:#06b6d4
    classDef external fill:#334155,color:#fff,stroke:#64748b

    class V frontend
    class R backend
    class G ai
    class K,N,B external
```

### Production Infrastructure

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Identity Provider | Render |
| Database | Neon |
| AI Inference | Groq |
| Email Service | Brevo |
| Source Control | GitHub |

### Vercel Configuration

| Setting | Value |
|---|---|
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Production Branch | `v3` |
| Production Domain | `pottalai.vercel.app` |

Production environment variables are managed through the Vercel dashboard.

---

## 🧪 Engineering Practices

- TypeScript type safety
- Reusable React components
- Centralized API communication
- Environment-based configuration
- Separation of business and presentation logic
- Custom hooks for reusable behavior
- Responsive interface design
- Protected application routes
- User-friendly loading and error states
- Git-based version control
- Production build validation
- Cloud deployment

---

## 🗺️ Project Roadmap

### Version 1 — Core Application

- [x] Association management
- [x] Member management
- [x] Contributions management
- [x] Project management
- [x] Documents and communication
- [x] Dashboard and statistics

### Version 2 — Security & Cloud

- [x] Keycloak integration
- [x] OAuth2 / OpenID Connect
- [x] JWT authentication
- [x] Role-based route protection
- [x] Automatic token refresh
- [x] Vercel deployment
- [x] Cloud backend integration

### Version 3 — AI & Financial Innovation

- [x] Redesigned dashboard
- [x] Modern sidebar navigation
- [x] Dedicated POTTAL AI interface
- [x] Floating AI assistant access
- [x] Conversation history
- [x] SSE response support
- [x] Multi-currency financial management
- [x] Exchange rate management
- [x] Association hierarchy support
- [x] Consolidated financial reporting
- [x] PDF and Excel reporting
- [x] Production deployment

### Future Enhancements

- [ ] Dark mode
- [ ] Internationalization (i18n)
- [ ] Advanced data visualization
- [ ] Real-time notifications
- [ ] Accessibility improvements (WCAG)
- [ ] Extended automated frontend testing
- [ ] End-to-end testing
- [ ] Performance monitoring
- [ ] Progressive Web App (PWA)
- [ ] React Native mobile application

---

## 🔗 Related Repositories

| Repository | Description |
|---|---|
| [GestionAssociations](https://github.com/Adiallo1404/GestionAssociations/tree/v3) | Spring Boot backend and AI agent |
| [gestion-associations-front](https://github.com/Adiallo1404/gestion-associations-front/tree/v3) | React / TypeScript frontend |
| [gestassoc-keycloak-image](https://github.com/Adiallo1404/gestassoc-keycloak-image) | Keycloak identity infrastructure |

---

## 👨‍💻 About the Author

<div align="center">

### Alassane Diallo

**Full Stack Software Developer**

Java • Spring Boot • React • Angular • React Native

Artificial Intelligence • Microservices • Secure APIs • Cloud Deployment

Passionate about designing modern, secure and intelligent applications that solve real-world challenges.

**Open to full-time software engineering opportunities (CDI) in France.**

[![GitHub](https://img.shields.io/badge/GitHub-Adiallo1404-181717?style=for-the-badge&logo=github)](https://github.com/Adiallo1404)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Alassane_Diallo-0077B5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/alassane-diallo-dev)
[![Email](https://img.shields.io/badge/Email-Contact_Me-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:alassanediallozig@gmail.com)

---

### ⭐ Support the Project

If you find POTTAL AI interesting, consider giving this repository a star.

**POTTAL AI — Technology, Intelligence & Community**

![Visitors](https://komarev.com/ghpvc/?username=Adiallo1404&label=Profile%20views&color=6366f1&style=flat-square)

</div>

# 🖥️ Association Management Platform — Frontend

A modern React application for managing associations, members, contributions, projects, documents, notifications, and administration workflows.

Built with React, TypeScript and Vite, the application provides an intuitive user experience for association management through a responsive and secure interface.

---

## 🌐 Live Demo

### Frontend Application

https://gestion-associations-front.vercel.app

### Backend API

https://gestionassociations.onrender.com

---

## 📸 Application Preview

![Association Management Dashboard](image.png)

*Main dashboard showing associations, members, contributions, roles and project statistics.*

---

## 🚀 Overview

The platform enables associations and non-profit organizations to manage their operations through a centralized web application.

### Core Domains

* 👥 Member Management
* 💰 Contributions & Payments
* 🏛️ Bureau & Governance
* 📅 Events & Activities
* 📁 Document Management
* 📨 Email Communication
* 🔔 Notifications
* 📊 Dashboard & Analytics
* 🔐 Role-Based Access Control

---

## 🛠️ Technology Stack

| Layer          | Technology       |
| -------------- | ---------------- |
| Framework      | React 19         |
| Language       | TypeScript       |
| Build Tool     | Vite             |
| Routing        | React Router DOM |
| HTTP Client    | Axios            |
| Data Fetching  | TanStack Query   |
| Charts         | Chart.js         |
| Notifications  | React Toastify   |
| PDF Generation | jsPDF            |
| Deployment     | Vercel           |

---

## ✨ Features

### 📊 Dashboard

* Global statistics
* Member analytics
* Contribution analytics
* Recent activity overview

### 👥 Member Management

* Create members
* Update member information
* Member history tracking
* Association assignment

### 💰 Contributions & Payments

* Contribution management
* Payment tracking
* Due date monitoring
* Status management

### 🏛️ Association Administration

* Association management
* User management
* Role assignment

### 📁 Documents

* Document management
* Secure sharing links

### 📨 Notifications

* Notification management
* Email integration

### 🔐 Security

* JWT Authentication
* Role-Based Access Control (RBAC)
* Protected Routes

---

## 🚀 Getting Started

### Prerequisites

* Node.js 18+
* npm

### Clone the Repository

```bash
git clone https://github.com/Adiallo1404/gestion-associations-front.git
cd gestion-associations-front
```

### Install Dependencies

```bash
npm install
```

### Run the Application

```bash
npm run dev
```

Application URL:

```text
http://localhost:5173
```

### Build for Production

```bash
npm run build
```

---

## 🔗 Backend Resources

### Backend Repository

https://github.com/Adiallo1404/GestionAssociations

### API Documentation

https://gestionassociations.onrender.com/swagger-ui/index.html

---

## 🏗️ Frontend Architecture

The application is organized around reusable components and feature-based pages.

```text
src
├── api
├── assets
├── components
├── context
├── hooks
├── pages
├── types
├── utils
├── App.tsx
└── main.tsx
```

---

## 🧪 Development Practices

* TypeScript Type Safety
* Reusable Components
* Feature-Based Organization
* API Abstraction Layer
* Responsive Design
* Protected Routes
* Clean Code Principles

---

## 🗺️ Roadmap

### Completed

* [x] Dashboard
* [x] Authentication
* [x] Member Management
* [x] Contributions Management
* [x] Payments Tracking
* [x] Role Management
* [x] Notifications
* [x] Responsive UI
* [x] Vercel Deployment

### Future Enhancements

* [ ] Dark Mode
* [ ] Advanced Analytics
* [ ] Real-Time Notifications
* [ ] Accessibility Improvements
* [ ] Internationalization (i18n)

---

## 👨‍💻 Author

**Alassane Diallo**

Frontend & Backend Developer

Focused on building modern, secure and scalable web applications.

## V3 — Test local

Copier `.env.example` vers `.env.local`, vérifier l’URL du backend local et la configuration Keycloak. Démarrer le backend sur la branche Neon de test, actions désactivées et fournisseur email simulé. Exécuter `npm ci`, `npm run build`, puis `npm run dev`. Ne pas déployer sur Vercel avant validation. Les historiques et confirmations sont chargés depuis les endpoints IA de l’association sélectionnée. Le rendu Markdown est volontairement limité et n’interprète pas le HTML. Les tendances historiques fictives ont été retirées ; la visualisation affiche les totaux disponibles.

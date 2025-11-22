# 📁 Project Camp — Backend API

A scalable and production-grade **Project Management Backend** built with **Node.js, Express, and MongoDB**, featuring robust authentication, role-based authorization, task hierarchy, notes, and member management.

This API follows clean controller → service → model architecture for maximum maintainability.

---

## 📌 Table of Contents
- Overview
- Features
- Tech Stack
- Architecture
- Folder Structure
- API Endpoints
- Environment Variables
- Getting Started
- Enhancements
- Author

---

## 🧩 Overview

Project Camp Backend provides a secure, scalable API for:

- User authentication (JWT + refresh token system)  
- Project lifecycle management  
- Task and subtask hierarchy  
- Member role management  
- Project notes  
- Email verification  
- Password reset tokens  

Includes modular structure, centralized error handling, and middleware-based security.

---

## 🚀 Features

### 🔐 Authentication & Security
- User registration & login  
- Encrypted passwords (bcrypt)  
- Access + refresh token system  
- Email verification  
- Forgot / reset password via secure tokens  
- Protected routes via middleware  
- **Full role-based access control (RBAC)**  

#### Roles & Permissions
| Role | Permissions |
|------|-------------|
| **admin** | Full control over project, tasks, members, notes |
| **project_admin** | Manage tasks, subtasks, and partial project settings |
| **member** | Basic access, can update subtask states |

---

### 📁 Project Management
- Create, update, delete projects  
- Fetch user-specific projects  
- View project details  
- Add members  
- Modify member roles  
- Remove members  

---

### 📝 Task & Subtask Management
- Create tasks under any project  
- Assign tasks to project members  
- Update task state  
- Delete tasks  
- Add subtasks  
- Member-level completion tracking  
- RBAC-controlled edit access  

---

### 🗒️ Project Notes
- Create project notes (admin only)  
- Edit or delete notes  
- RBAC-protected access  
- Fetch all notes by project  

---

### ⚙️ System Design Highlights
- Modular folder architecture  
- Service-layer driven business logic  
- Centralized API error handling  
- Environment-driven configuration  
- Standardized API responses  

---

## 🛠️ Tech Stack

| Category | Tools |
|----------|-------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT (access + refresh), bcrypt |
| Security | Role-based middleware, validation |
| Utilities | cookie-parser, dotenv |
| Architecture | MVC + Service Layer |

---
## 🏗️ Architecture Diagram
```text
Client
↓
Routes
↓
Controllers
↓
Services
↓
Models
↓
MongoDB
↓
Middleware (Auth, Error Handler)
↓
Standardized Response Handler
```


---

## 📂 Folder Structure

```text
project-camp-backend/
│
├── src/
│   ├── controllers/        # Route controllers
│   ├── db/                 # MongoDB connection file
│   ├── middlewares/        # Auth + error middlewares
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API endpoints
│   ├── services/           # Business logic layer
│   ├── utils/              # Helper utilities
│   └── index.js            # Entry point
│
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```


---

## 🛣️ API Endpoints

### 🔐 Auth Routes
| Method | Endpoint |
|--------|----------|
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| POST | `/api/auth/logout` |
| GET | `/api/auth/current-user` |
| POST | `/api/auth/refresh-token` |
| GET | `/api/auth/verify-email/:token` |
| POST | `/api/auth/forgot-password` |
| POST | `/api/auth/reset-password/:resetToken` |
| POST | `/api/auth/resend-email-verification` |

---

### 📁 Project Routes
| Method | Endpoint |
|--------|----------|
| GET | `/api/projects/` |
| POST | `/api/projects/` |
| GET | `/api/projects/:projectId` |
| PUT | `/api/projects/:projectId` |
| DELETE | `/api/projects/:projectId` |

---

### 👥 Project Member Routes
| Method | Endpoint |
|--------|----------|
| GET | `/api/projects/:projectId/members` |
| POST | `/api/projects/:projectId/members` |
| PUT | `/api/projects/:projectId/members/:userId` |
| DELETE | `/api/projects/:projectId/members/:userId` |

---

### 📝 Task Routes
| Method | Endpoint |
|--------|----------|
| GET | `/api/tasks/:projectId` |
| POST | `/api/tasks/:projectId` |
| GET | `/api/tasks/:projectId/t/:taskId` |
| PUT | `/api/tasks/:projectId/t/:taskId` |
| DELETE | `/api/tasks/:projectId/t/:taskId` |

---

### ✔️ Subtask Routes
| Method | Endpoint |
|--------|----------|
| POST | `/api/tasks/:projectId/t/:taskId/subtasks` |
| PUT | `/api/tasks/:projectId/st/:subtaskId` |
| DELETE | `/api/tasks/:projectId/st/:subtaskId` |

---

### 🗒️ Note Routes
| Method | Endpoint |
|--------|----------|
| GET | `/api/notes/:projectId` |
| POST | `/api/notes/:projectId` |
| GET | `/api/notes/:projectId/n/:noteId` |
| PUT | `/api/notes/:projectId/n/:noteId` |
| DELETE | `/api/notes/:projectId/n/:noteId` |

---

## 🔑 Environment Variables

Create a `.env` file:

```env
PORT=
MONGO_URI=
ACCESS_TOKEN_SECRET=
REFRESH_TOKEN_SECRET=
EMAIL_VERIFY_TOKEN_SECRET=
RESET_PASSWORD_TOKEN_SECRET=
CLIENT_URL=
```


---

## 🏁 Getting Started

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/Shuvradip-Chakraborty/project-camp-backend.git
cd project-camp-backend
```

### 2️⃣ Install Dependencies
```bash
npm install
```

### 3️⃣ Start Development Server
```bash
npm run dev
```

### 4️⃣ Production Start
```bash
npm start
```

---

## 🔮 Future Enhancements

- File uploads (attachments)  
- Project analytics dashboard  
- Task deadlines & reminders  
- Activity logs  
- Real-time collaboration (WebSockets)  
- Pagination & filtering  

---

## 👤 Author
**Shuvradip Chakraborty**  
Backend Developer — Node.js | MongoDB | Express


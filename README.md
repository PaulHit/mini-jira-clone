# 🎯 Mini-Jira (Issue Tracker)

A full-stack Kanban board application that demonstrates enterprise workflow understanding. This project replicates the core functionality of Jira/Trello, featuring drag-and-drop task management, smart priority sorting, and a persistent SQL database connection.

![Project Status](https://img.shields.io/badge/status-active-success)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Key Features

- **Interactive Kanban Board:** Drag and drop tasks between "To Do," "In Progress," and "Done" columns using `@dnd-kit`.
- **Full CRUD Management:** Users can Create, Read, Update (details & status), and Delete tickets.
- **Smart Priority Sorting:** Tickets automatically sort themselves within columns based on importance (Critical → Low).
- **Polished UI/UX:** Features a "Glassmorphism" design with blurred modal overlays and professional "Traffic Light" priority coloring.
- **Safe Deletion:** Includes a custom confirmation modal to prevent accidental data loss.
- **Real-time Persistence:** Updates are optimistically rendered in the UI for instant feedback and synced to a PostgreSQL database.

## 🛠 Tech Stack

**Frontend:**

- React (Vite)
- Tailwind CSS (v4) for styling
- @dnd-kit (Accessible drag-and-drop)
- Axios

**Backend:**

- Node.js & Express
- PostgreSQL (Database)
- node-postgres (pg) driver
- CORS & Dotenv

---

## 🚀 Getting Started

Follow these instructions to get the project running on your local machine.

### Prerequisites

- Node.js installed
- PostgreSQL installed and running

### 1. Database Setup

Create a local PostgreSQL database named `minijira`.

```sql
CREATE DATABASE minijira;

-- Run this query to create the tickets table:
CREATE TABLE tickets (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'todo',
    priority VARCHAR(50) DEFAULT 'medium',
    assignee VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. Backend Setup

The backend runs on **Port 5001**

1. Navigate to the backend folder: `cd mini-jira-backend`
2. Install dependencies: `npm install`
3. Create a `.env` file in this folder and add your database credentials:

```
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=minijira
```

4. Start the server: `node server.js`

### 3. Backend Setup

1. Open a new terminal and navigate to the frontend folder: `cd mini-jira-frontend`
2. Install Dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Open your browser to the local URL (usually `http://localhost:5173`).

## 🔮 Future Roadmap

- [x] **Core Kanban:** Drag & Drop functionality.
- [x] **Database Integration:** Persistent PostgreSQL storage.
- [x] **Smart Sorting:** Auto-sort tasks by priority level.
- [x] **Create Ticket UI:** Modal form to add new tasks.
- [x] **Edit & Delete:** Ability to modify details or remove tickets with safety checks.
- [ ] **Deployment:** Host Backend on Render/Railway and Frontend on Vercel.
- [ ] **User Auth:** Add login/signup functionality.

# StudyMate – Student Life Planner

**Plan smarter, study better, live better.**

## 1. Project Overview

StudyMate is a full-stack web application designed to help students organize their academic activities and manage their tasks.

It provides a simple dashboard where students can create, organize, track, and update their tasks in one place.

The main goal is to help students manage their workload and use their time more effectively.

## 2. Main Features

- **User Authentication:** Create an account, log in, and log out securely.
- **Task Management:** Create, view, edit, and delete tasks.
- **Task Priority:** Assign each task a priority level: High, Medium, or Low. Medium is the default priority.
- **Task Status:** Mark tasks as completed or active.
- **Search:** Find tasks using the search feature.
- **Filtering:** Filter tasks by their completion status.
- **Dashboard:** View task information and progress.
- **User Roles:** Support for Student and Admin roles.
- **Data Persistence:** Store user accounts and tasks in a MySQL database.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Web page structure |
| CSS | Styling and layout |
| JavaScript | Application functionality |
| React | Frontend development |
| Vite | Frontend development server |
| Node.js | Backend runtime environment |
| Express.js | Backend API |
| MySQL 8 | Database |
| Prisma ORM | Database access and management |
| JWT | Authentication |
| Git and GitHub | Version control |

## 4. Project Structure

```text
StudyMate/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── api.js
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── routes/
│   │   └── middleware/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## 5. How the Application Works

StudyMate uses a frontend, a backend, and a database.

1. **React frontend:** Displays the application and allows users to interact with it.
2. **Express backend:** Receives API requests and processes application operations.
3. **Prisma ORM:** Communicates with the MySQL database.
4. **MySQL database:** Stores user accounts and tasks.

The communication follows this flow:

**React → Express API → Prisma ORM → MySQL**

The frontend does not connect directly to MySQL. All database operations are handled by the backend.

## 6. Database Setup

StudyMate uses **MySQL 8 and Prisma ORM**.

Two databases are used:

| Database | Purpose |
|---|---|
| `studymate` | Main application database |
| `studymate_shadow` | Shadow database used by Prisma during development migrations |

### Configure the environment

1. Make sure MySQL is installed and running.
2. Open the `backend` folder.
3. Copy `.env.example` and create a file named `.env`.
4. Add your local database credentials and a JWT secret.

The `.env` file contains private configuration and must never be committed to GitHub.

The application uses a dedicated MySQL account rather than the MySQL `root` account.

## 7. Installation and Running the Application

### Requirements

- Node.js and npm
- MySQL 8
- Git

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd StudyMate
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### Step 2: Install backend dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Prisma

```bash
npx prisma generate
npx prisma migrate deploy
```

### Step 4: Start the backend

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### Step 5: Install frontend dependencies

Open a second terminal:

```bash
cd frontend
npm install
```

### Step 6: Start the frontend

```bash
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

## 8. User Roles and Permissions

StudyMate supports two roles:

**Student**
- Register and log in.
- Create and manage personal tasks.
- Assign priorities to tasks.
- Track task completion.

**Admin**
- Log in with an administrator account.
- Manage personal tasks.
- Access the protected users endpoint to retrieve registered user information.

The backend checks permissions before allowing access to protected resources. Students cannot access the administrator-only users endpoint.

## 9. Security

StudyMate includes several security measures:

- Passwords are stored as hashes, not plain text.
- Authentication uses JWT.
- Authentication cookies are HttpOnly.
- Protected API routes require authentication.
- Users can only manage their own tasks.
- Administrator-only routes check the user's role.
- Environment variables are kept outside version control.

## 10. Project Objective

The objective of StudyMate is to provide students with a simple and organized platform for managing academic tasks.

By combining task management, priority levels, authentication, and persistent database storage, StudyMate helps students plan their work and monitor their progress.

**StudyMate – Plan smarter, study better, live better.**
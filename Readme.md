# 🏠 Roomie — Find Your Space. Find Your People.

**A Full-Stack Rental Property & Roommate Discovery Platform**

Roomie is a web-based platform designed to simplify the process of finding rental properties and compatible roommates. It connects tenants, property owners, and administrators through a centralized platform that brings property discovery, roommate discovery, rental applications, and property management together.

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [Problem Statement](#-problem-statement)
- [Project Objectives](#-project-objectives)
- [User Roles](#-user-roles)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Database Structure](#-database-structure)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Development Status](#-development-status)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [License](#-license)

---

## 📖 About the Project

Finding suitable accommodation is often challenging, especially for students, working professionals, and individuals relocating to new cities. Finding a compatible roommate can make the process even more difficult.

**Roomie** aims to solve this problem by providing a centralized platform where users can discover rental properties and potential roommates in one place.

The platform provides separate functionalities for tenants, property owners, and administrators, creating an organized rental discovery and management experience.

## 🎯 Problem Statement

Traditional rental searching often involves multiple platforms, scattered property information, and time-consuming communication between tenants and property owners.

Additionally, individuals looking for shared accommodation may struggle to find roommates with compatible lifestyles, preferences, and budgets.

Roomie addresses these challenges by bringing property discovery and roommate discovery into a single platform.

## 🚀 Project Objectives

- Simplify rental property discovery.
- Help users find compatible roommates.
- Provide property owners with listing management capabilities.
- Enable tenants to submit and track rental applications.
- Provide a centralized communication experience.
- Allow administrators to manage users, listings, and reports.
- Build a scalable and maintainable full-stack web application.

## 👥 User Roles

### 1. Tenant
- Search and explore rental properties.
- View detailed property information.
- Save favorite properties.
- Discover potential roommates.
- Manage roommate profiles.
- Apply for rental properties.
- Communicate through messaging.
- Submit reports when necessary.

### 2. Property Owner
- Create and manage property listings.
- Upload property images.
- Add property amenities and details.
- Manage rental applications.
- Review interested tenants.
- Communicate with applicants.

### 3. Administrator
- Monitor platform activities.
- Manage user accounts.
- Review property listings.
- Approve or reject property submissions.
- Review and manage user reports.
- Monitor platform statistics.

## ✨ Features

| Module | Description |
|---|---|
| User Authentication | Registration, login, and password recovery |
| Property Discovery | Explore and search rental properties |
| Property Details | View property information, images, and amenities |
| Property Management | Create, edit, and manage rental listings |
| Saved Properties | Save preferred rental properties |
| Rental Applications | Submit and manage property applications |
| Roommate Discovery | Explore potential roommates |
| Roommate Profiles | Display lifestyle, preferences, and budget information |
| Messaging | Communication between platform users |
| Reporting System | Report suspicious users or property listings |
| Admin Dashboard | Monitor platform activity |
| User Management | Manage user accounts and account status |
| Listing Management | Review and manage property listings |

*Feature availability depends on the current development and backend integration status.*

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Frontend development and build tooling |
| React Router DOM | Client-side routing |
| Axios | HTTP communication |
| CSS | Styling and responsive layouts |
| Lucide React | Interface icons |

### Backend

| Technology | Purpose |
|---|---|
| Python | Backend programming language |
| Flask | Backend web framework |
| Flask-SQLAlchemy | Database ORM integration |
| Flask-Migrate | Database schema migrations |
| Flask-JWT-Extended | JWT authentication support |
| Flask-Bcrypt | Password hashing |
| Flask-CORS | Cross-origin resource sharing |

### Database & Tools

| Technology | Purpose |
|---|---|
| MySQL | Relational database |
| MySQL Workbench | Database management |
| PyMySQL | Python MySQL database driver |
| Marshmallow | Data serialization and validation support |
| python-dotenv | Environment variable management |
| email-validator | Email validation |
| pytest | Backend testing |
| Git & GitHub | Version control and collaboration |

---

## 🏗️ System Architecture

Roomie follows a frontend-backend-database architecture.

```text
                  ROOMIE APPLICATION
                          |
              +-----------+-----------+
              |                       |
         FRONTEND                  BACKEND
              |                       |
         React.js                    Flask
              |                       |
         Vite / CSS             REST API Layer
              |                       |
         Axios Requests         Business Logic
              |                       |
              +----------+------------+
                         |
                   SQLAlchemy ORM
                         |
                    MySQL Database
```

### Architecture Responsibilities

**Frontend**
- Displays the user interface.
- Handles navigation and user interactions.
- Collects form data.
- Communicates with backend APIs.

**Backend**
- Handles application business logic.
- Processes API requests.
- Validates incoming data.
- Manages authentication and authorization.
- Performs database operations.

**Database**
- Stores user information.
- Stores property listings and images references.
- Stores applications and saved properties.
- Stores roommate profiles.
- Stores conversations, messages, and reports.

---

## 🗄️ Database Structure

Roomie uses MySQL with Flask-SQLAlchemy for database operations.

The initial database schema contains **14 application tables**.

| No. | Table | Purpose |
|---|---|---|
| 1 | `users` | Common user information |
| 2 | `tenant_profiles` | Tenant-specific information |
| 3 | `owner_profiles` | Property owner information |
| 4 | `properties` | Rental property listings |
| 5 | `property_amenities` | Property amenities |
| 6 | `property_images` | Property image references |
| 7 | `property_applications` | Rental applications |
| 8 | `saved_properties` | Saved rental properties |
| 9 | `roommate_profiles` | Roommate information |
| 10 | `roommate_shortlists` | Shortlisted roommates |
| 11 | `conversations` | User conversations |
| 12 | `messages` | Conversation messages |
| 13 | `reports` | User and property reports |
| 14 | `activity_logs` | Platform activity records |

**Additional table:** `alembic_version` is maintained by Flask-Migrate to track database migration versions.

### Database Management

Database migrations are handled using Flask-Migrate and Alembic.

This allows database schema changes to be tracked and applied systematically.

---

## 📁 Project Structure

```text
roomie/
│
├── frontend/
│   ├── src/
│   │   ├── admin/
│   │   ├── owner/
│   │   ├── tenant/
│   │   ├── models/
│   │   ├── styles/
│   │   └── ...
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   │
│   ├── app/
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── tenant_profile.py
│   │   │   ├── owner_profile.py
│   │   │   ├── property.py
│   │   │   ├── property_amenity.py
│   │   │   ├── property_image.py
│   │   │   ├── property_application.py
│   │   │   ├── saved_property.py
│   │   │   ├── roommate_profile.py
│   │   │   ├── roommate_shortlist.py
│   │   │   ├── conversation.py
│   │   │   ├── message.py
│   │   │   ├── report.py
│   │   │   └── activity_log.py
│   │   │
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── config.py
│   │   └── __init__.py
│   │
│   ├── migrations/
│   │   └── versions/
│   │
│   ├── venv/
│   ├── .env
│   ├── .env.example
│   ├── requirements.txt
│   └── run.py
│
└── README.md
```

*The frontend tree above is a high-level representation. Adjust individual folder names to match the actual repository structure before publishing.*

---

## ⚙️ Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

Make sure you have installed:

- Python 3.10 or later
- Node.js and npm
- MySQL Server
- MySQL Workbench (recommended)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/roomie.git
```

Navigate to the project directory:

```bash
cd roomie
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Database Setup

1. Start MySQL Server.
2. Open MySQL Workbench.
3. Create a database named:

```sql
CREATE DATABASE roomie_db;
```

4. Configure the database connection in the backend `.env` file.

### 4. Environment Configuration

Create a `.env` file inside the backend directory.

Example:

```env
FLASK_ENV=development
FLASK_HOST=127.0.0.1
PORT=5000

SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret-key

DATABASE_URL=mysql+pymysql://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:3306/roomie_db
```

Replace the placeholder values with your local configuration.

**Important:** Never commit `.env` or expose database passwords and secret keys publicly.

### 5. Database Migrations

The initial migration has already been created in the development database.

For an existing repository checkout, apply the available migrations with:

```bash
python -m flask --app run.py db upgrade
```

To generate a migration after making model changes:

```bash
python -m flask --app run.py db migrate -m "Describe your changes"
```

Review the generated migration before applying it.

### 6. Run the Backend

From the backend directory, with the virtual environment activated:

```bash
python run.py
```

The development server is configured to run at:

```text
http://127.0.0.1:5000
```

### 7. Frontend Setup

Open a new terminal and navigate to the actual frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

---

## 📊 Development Status

Roomie is under active development.

| Component | Status |
|---|---|
| Frontend page development | Completed |
| Frontend mock functionality | Implemented in several modules |
| Backend environment setup | Completed |
| Flask application configuration | Completed |
| MySQL database connection | Verified |
| SQLAlchemy models | Completed |
| Database migration setup | Completed |
| Initial database migration | Applied successfully |
| Authentication APIs | In Progress |
| JWT authentication workflow | Pending |
| Role-based authorization | Pending |
| Property APIs | Pending |
| Roommate APIs | Pending |
| Messaging APIs | Pending |
| Admin APIs | Pending |
| Frontend-backend integration | Pending |
| Production deployment | Pending |

---

## 🔮 Future Enhancements

The following improvements are planned for future development:

- Complete JWT-based authentication.
- Implement role-based access control.
- Integrate all frontend modules with backend APIs.
- Implement property search and filtering APIs.
- Develop complete rental application workflows.
- Implement roommate discovery and matching improvements.
- Add real-time messaging.
- Implement secure property image uploads and storage.
- Add email verification and password recovery.
- Improve automated testing and application performance.
- Deploy the application to production infrastructure.

---

## 🤝 Contributing

Contributions and suggestions are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Commit your changes with a descriptive message.
5. Push your branch.
6. Open a Pull Request.

---

## 📄 License

The licensing terms for this project have not yet been specified.

A license can be added once the project owner selects one.

---

## 👨‍💻 Project Information

**Project:** Roomie  
**Category:** Full-Stack Web Application  
**Domain:** Rental Property & Roommate Discovery  
**Frontend:** React.js  
**Backend:** Python Flask  
**Database:** MySQL  

**Tagline:** Find Your Space. Find Your People.

---

<p align="center">
  <b>Roomie — Making the search for a place and a roommate simpler.</b>
</p>

<p align="center">
  Built with ❤️ using React, Flask, Python and MySQL.
</p>

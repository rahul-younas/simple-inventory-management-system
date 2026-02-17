# Simple Inventory Management System

A modern, role-based inventory management application built with **Next.js 15**, **Tailwind CSS**, and **MongoDB**. Designed for university final deliverables, this project features comprehensive asset tracking, user management, and reporting capabilities.

## 🚀 Features

*   **Role-Based Access Control (RBAC)**:
    *   **Admin**: Full access to all modules (User Management, Settings, etc.).
    *   **Manager**: Can manage assets, categories, and locations but cannot manage users.
    *   **Viewer**: Read-only access to assets and reports.
*   **Asset Management**:
    *   Create, Read, Update, Delete (CRUD) operations for assets.
    *   Track assets by Category, Location, Status, and Serial Number.
    *   Asset audit trail (created by/updated at).
*   **Inventory Organization**:
    *   Manage **Categories** with low-stock threshold alerts.
    *   Manage **Locations** for physical asset tracking.
*   **Reporting Dashboard**:
    *   Visual statistics for total assets, value, and distribution.
    *   **Low Stock Reports**: Alerts for items below defined thresholds.
    *   **Assets by Location**: Grouped view of inventory distribution.
*   **Search & Filtering**:
    *   Global search by asset name or serial number.
    *   Advanced filtering by category, location, and status.
*   **User Management**:
    *   Admin interface to manage user roles and account status (Active/Inactive).
*   **Modern UI/UX**:
    *   Glassmorphism design aesthetic.
    *   Responsive layout for desktop and tablet.
    *   Interactive components (Modals, Toasts, Transitions).

## 🛠️ Tech Stack

*   **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
*   **Language**: JavaScript (ES6+)
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
*   **Database**: [MongoDB](https://www.mongodb.com/) (with Mongoose ODM)
*   **Authentication**: [NextAuth.js v5](https://authjs.dev/) (Beta)
*   **Icons**: [Heroicons](https://heroicons.com/)
*   **Utils**: `date-fns` (Date formatting), `bcryptjs` (Password hashing)

## 📦 Getting Started

### Prerequisites

*   Node.js (v18 or higher)
*   MongoDB (Local instance or Atlas URI)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/simple-inventory-system.git
    cd simple-inventory-system
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    OR
    npm i
    ```

3.  **Configure Environment Variables:**
    Create a `.env.local` file in the root directory:
    ```env
    MONGODB_URI=mongodb://localhost:27017/simple-inventory
    NEXTAUTH_SECRET=your_super_secret_key_here
    NEXTAUTH_URL=http://localhost:3000
    ```

4.  **Seed the Database:**
    To initialize the system with default users and sample data, start the server and visit the seed endpoint.
    
    First, run the development server:
    ```bash
    npm run dev
    ```
    
    Then, open your browser and navigate to:
    `http://localhost:3000/api/seed`
    
    You should see a JSON success message.

5.  **Access the Application:**
    Navigate to `http://localhost:3000` to see the landing page.

## 🔐 Default Credentials

Use these accounts to test different roles:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@inventory.com` | `Admin@123` | Full System Access |
| **Manager** | `manager@inventory.com` | `Manager@123` | Manage Assets/Categories/Locations |
| **Viewer** | `viewer@inventory.com` | `Viewer@123` | View Only |

## 📂 Project Structure

```
├── app/                  # Next.js App Router
│   ├── api/              # API Routes (Backend)
│   ├── dashboard/        # Protected Dashboard Pages
│   ├── login/            # Authentication Pages
│   ├── globals.css       # Global Styles & Tailwind
│   └── layout.js         # Root Layout
├── components/           # Reusable Components
│   ├── assets/           # Asset-specific components
│   ├── layout/           # Sidebar, Navbar
│   └── ui/               # Generic UI (Button, Card, Modal)
├── lib/                  # Utilities (DB connection, Auth)
├── models/               # Mongoose Models (User, Asset, etc.)
└── public/               # Static Assets
```

## 📄 Documentation

For technical diagrams and design documentation, please refer to:
*   `3_FinalReport.docx`: Contains data for DFD, ERD, and Gantt charts.
*   `README.md`: Complete documentation of the project.


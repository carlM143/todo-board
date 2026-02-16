# 📋 To-Do Board Application

A full-stack task management application with drag-and-drop functionality, built with React and Laravel 11.

## 🚀 Features

### Core Features
- ✅ User Authentication (Register/Login with Laravel Sanctum)
- ✅ Category Management (Create, Edit, Delete, Reorder)
- ✅ Task Management (Create, Edit, Delete with full CRUD)
- ✅ Native HTML5 Drag & Drop (No external libraries)
- ✅ Auto-Save Draft Descriptions
- ✅ Expiry Date Notifications
- ✅ **Task History Tracking** (BONUS)

### Additional Features
- 🎨 Professional UI with Tailwind CSS
- 🔔 Real-time Toast Notifications
- 📱 Responsive Design
- 🔒 Secure API with Token Authentication
- ⚡ Fast and Smooth UX

## 🛠️ Tech Stack

**Frontend:**
- React 18
- Vite
- React Router DOM
- Axios
- Tailwind CSS
- React Hot Toast
- Date-fns

**Backend:**
- Laravel 11
- MySQL
- Laravel Sanctum
- RESTful API

## 📦 Installation

### Prerequisites
- Node.js (v18+)
- PHP 8.2+
- Composer
- MySQL

### Backend Setup

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
composer install
```

3. Configure environment:
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```env
DB_DATABASE=todo_board
DB_USERNAME=root
DB_PASSWORD=your_password
```

5. Generate application key:
```bash
php artisan key:generate
```

6. Run migrations:
```bash
php artisan migrate
```

7. Start server:
```bash
php artisan serve
```

Backend runs at: `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend runs at: `http://localhost:5173`

## 📖 Usage

1. Open `http://localhost:5173` in your browser
2. Register a new account
3. Create categories (e.g., "To Do", "In Progress", "Done")
4. Create tasks and assign them to categories
5. Drag and drop tasks between categories
6. Set expiry dates and get notifications
7. View task history to see all changes

## 🎯 Features Demonstration

### Drag and Drop
- Tasks can be dragged between categories
- Visual feedback during drag
- Automatic history tracking

### Auto-Save Draft
- Descriptions auto-save after 1 second
- Prevents data loss during editing

### Expiry Notifications
- Yellow badge: Expiring within 3 days
- Orange badge: Due today
- Red badge: Expired
- Toast notifications for tasks expiring within 24 hours

### Task History
- Tracks creation, updates, moves, and deletions
- Shows timestamps and user information
- Displays before/after values for changes



## 🧪 Testing

Manual testing checklist:
- [ ] Register and login
- [ ] Create/edit/delete categories
- [ ] Create/edit/delete tasks
- [ ] Drag tasks between categories
- [ ] Set expiry dates and check notifications
- [ ] Edit task description and verify auto-save
- [ ] View task history
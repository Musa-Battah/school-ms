# 🏫 School Management System

A comprehensive school management system built with Next.js, PostgreSQL, and a modern dark theme interface. Manage students, classes, attendance, and enrollments all in one place.

## ✨ Live Demo

[View Live Demo](https://your-vercel-url.vercel.app)

## 📋 Features

### Student Management
- ✅ Add, view, edit, and delete students
- ✅ Search students by name or admission number
- ✅ Track student personal information and parent/guardian details
- ✅ View student enrollment history

### Class Management
- ✅ Create and manage classes
- ✅ Assign class teachers
- ✅ Track class capacity and current enrollment
- ✅ View student count per class

### Enrollment System
- ✅ Enroll students in classes
- ✅ Track academic year
- ✅ Prevent duplicate enrollments
- ✅ View all enrolled students per class

### Attendance Tracking
- ✅ Mark daily attendance by class
- ✅ Track status: Present, Absent, Late, Excused
- ✅ Add notes for attendance records
- ✅ View attendance history
- ✅ Real-time attendance summary

### Dashboard
- ✅ Real-time statistics (total students, teachers, classes)
- ✅ Today's attendance count
- ✅ Classes overview with enrollment numbers
- ✅ Recent enrollments list
- ✅ Quick action buttons

### User Interface
- ✅ Modern dark theme design
- ✅ Fully responsive (mobile, tablet, desktop)
- ✅ Mobile hamburger menu navigation
- ✅ Clean, professional layout

## 🛠️ Technology Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **CSS3** - Custom styling with dark theme
- **Mobile-First Design** - Responsive for all devices

### Backend
- **Next.js API Routes** - RESTful API endpoints
- **PostgreSQL** - Relational database
- **Neon** - Cloud PostgreSQL hosting

### Database Schema
The system uses 8 interconnected tables:
- `students` - Student information
- `teachers` - Staff records
- `classes` - Class information
- `subjects` - Available subjects
- `enrollment` - Student-class enrollment
- `attendance` - Daily attendance records
- `grades` - Academic results
- `fee_structures` & `fee_payments` - Financial tracking

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database (Neon recommended)
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/musa-battah/school-ms.git
cd school-ms

# .env.example 

# Neon PostgreSQL Connection
PGHOST=your_neon_host
PGPORT=5432
PGDATABASE=neondb
PGUSER=your_user
PGPASSWORD=your_password
PGSSLMODE=require
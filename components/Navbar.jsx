'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link href="/" className="logo" onClick={closeMenu}>
          🏫 <span>School</span> MS
        </Link>
        
        <button className="mobile-menu-btn" onClick={toggleMenu}>
          <span className="hamburger-icon">☰</span>
        </button>
        
        <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
          <Link href="/dashboard" className="nav-link" onClick={closeMenu}>Dashboard</Link>
          <Link href="/students" className="nav-link" onClick={closeMenu}>Students</Link>
          <Link href="/students/new" className="nav-link" onClick={closeMenu}>Add Student</Link>
          <Link href="/attendance/mark" className="nav-link" onClick={closeMenu}>Take Attendance</Link>
        </div>
      </div>
    </nav>
  );
}
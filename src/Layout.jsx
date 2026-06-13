import React from 'react';
import './Dashboard.css'; // Reuse sidebar/header styles for now

const Layout = ({ children, currentPage, setCurrentPage, onLogout }) => {
  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>JUST BOOKING</h2>
        </div>
        <nav className="sidebar-nav">
          <ul>
            <li 
              className={currentPage === 'dashboard' ? 'active' : ''}
              onClick={() => setCurrentPage('dashboard')}
            >
              <span className="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
              </span>
              Dashboard
            </li>
            <li 
              className={currentPage === 'dormitory' ? 'active' : ''}
              onClick={() => setCurrentPage('dormitory')}
            >
              <span className="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18"></path><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"></path><path d="M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"></path></svg>
              </span>
              Dormitory Management
            </li>
            <li 
              className={currentPage === 'userAccounts' ? 'active' : ''}
              onClick={() => setCurrentPage('userAccounts')}
            >
              <span className="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </span>
              User Accounts
            </li>
            <li 
              className={currentPage === 'adminUsers' ? 'active' : ''}
              onClick={() => setCurrentPage('adminUsers')}
            >
              <span className="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              </span>
              Admin Users
            </li>
            <li 
              className={currentPage === 'bookings' ? 'active' : ''}
              onClick={() => setCurrentPage('bookings')}
            >
              <span className="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              </span>
              Bookings
            </li>
            <li 
              className={currentPage === 'reviews' ? 'active' : ''}
              onClick={() => setCurrentPage('reviews')}
            >
              <span className="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
              </span>
              Reviews
            </li>
          </ul>
        </nav>
        <div className="sidebar-footer">
          <div className="logout-btn" onClick={onLogout}>
            <span className="icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            </span>
            Logout
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="header">
          <h1 className="page-title">
            {currentPage === 'dashboard' && 'Dashboard'}
            {currentPage === 'userAccounts' && 'User Accounts'}
            {currentPage === 'dormitory' && 'Dormitory Management'}
            {currentPage === 'adminUsers' && 'Admin Users'}
            {currentPage === 'approvalDetail' && 'Approval Detail'}
            {currentPage === 'bookings' && 'Bookings Management'}
            {currentPage === 'reviews' && 'Reviews Management'}
          </h1>
          <div className="header-right">
            <div className="notification">
              <span className="dot"></span>
            </div>
            <div className="admin-profile">
              <div className="profile-info">
                <span className="name">Admin Profile</span>
                <span className="role">Super Admin</span>
              </div>
              <div className="avatar"></div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        {children}
      </main>
    </div>
  );
};

export default Layout;

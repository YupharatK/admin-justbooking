import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import { getPendingDormitories, getAllUsers, getAllDormitories, getAllBookings } from './services/api';

const DashboardContent = ({ setCurrentPage, setSelectedDorm }) => {
  const [pendingDorms, setPendingDorms] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalDorms, setTotalDorms] = useState(0);
  const [todayBookings, setTodayBookings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // We will attempt to fetch everything, but if one fails (e.g. endpoint doesn't exist), we catch it individually.
      const fetchPending = getPendingDormitories().catch(() => ({ dormitories: [] }));
      const fetchUsers = getAllUsers().catch(() => ({ users: [] }));
      const fetchDormCount = getAllDormitories().catch(() => ({ dormitories: [] }));
      const fetchBookings = getAllBookings().catch(() => ({ bookings: [] }));

      const [pendingRes, usersRes, dormCountRes, bookingsRes] = await Promise.all([
        fetchPending,
        fetchUsers,
        fetchDormCount,
        fetchBookings
      ]);

      setPendingDorms(Array.isArray(pendingRes) ? pendingRes : (pendingRes.dormitories || []));
      
      const userList = Array.isArray(usersRes) ? usersRes : (usersRes.users || []);
      setTotalUsers(userList.length);

      const dormListForCount = Array.isArray(dormCountRes) ? dormCountRes : (dormCountRes.dormitories || dormCountRes.data || []);
      setTotalDorms(dormListForCount.length);

      const bookingList = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes.bookings || []);
      // Calculate today's successful bookings (example logic)
      const today = new Date().toDateString();
      const todayCount = bookingList.filter(b => 
        (b.status === 'confirmed' || b.status === 'paid') && 
        new Date(b.created_at).toDateString() === today
      ).length;
      setTodayBookings(todayCount || bookingList.length); // fallback to total if no date filtering works

    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleReviewDorm = (dorm) => {
    setSelectedDorm(dorm);
    setCurrentPage('approvalDetail');
  };
  return (
    <div className="content-area">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon light-blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><line x1="9" y1="4" x2="9" y2="20"></line></svg>
            </div>
            <span className="stat-badge success">+12%</span>
          </div>
          <p className="stat-label">จำนวนหอพักทั้งหมด</p>
          <h2 className="stat-value">{totalDorms.toLocaleString()}</h2>
        </div>
        
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon light-blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            </div>
            <span className="stat-badge success">Live</span>
          </div>
          <p className="stat-label">จำนวนผู้ใช้งานทั้งหมด</p>
          <h2 className="stat-value">{totalUsers.toLocaleString()}</h2>
        </div>

        <div className="stat-card primary">
          <div className="stat-header">
            <div className="stat-icon white-transparent">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="12" cy="14" r="3"></circle><line x1="12" y1="12" x2="12" y2="14"></line></svg>
            </div>
          </div>
          <p className="stat-label">รออนุมัติหอพักใหม่</p>
          <h2 className="stat-value">{pendingDorms.length}</h2>
        </div>

        <div className="stat-card">
          <p className="stat-label">การจองทั้งหมด</p>
          <h2 className="stat-value">{todayBookings.toLocaleString()}</h2>
        </div>
      </div>

      {/* Table Section */}
      <div className="table-container">
        <div className="table-header">
          <div>
            <h2>รายการรออนุมัติหอพักใหม่</h2>
            <p>Pending Dormitories Approval Requests</p>
          </div>
          <a href="#" className="view-all">ดูทั้งหมด &rarr;</a>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ชื่อหอพัก</th>
              <th>ชื่อเจ้าของ</th>
              <th>วันที่ส่งคำขอ</th>
              <th>สถานะ</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{textAlign: 'center'}}>กำลังโหลดข้อมูล...</td></tr>
            ) : error ? (
              <tr><td colSpan="5" style={{textAlign: 'center', color: 'red'}}>{error}</td></tr>
            ) : pendingDorms.length > 0 ? pendingDorms.map(dorm => (
              <tr key={dorm.id}>
                <td>
                  <div className="dorm-info">
                    <div className="dorm-img">
                      {dorm.cover_image_url && <img src={dorm.cover_image_url} alt="" style={{width: '100%', height: '100%', borderRadius: '4px', objectFit: 'cover'}}/>}
                    </div>
                    <div>
                      <div className="dorm-name">{dorm.name}</div>
                      <div className="dorm-location">{dorm.address}</div>
                    </div>
                  </div>
                </td>
                <td>{dorm.owner_id}</td>
                <td>{dorm.created_at ? new Date(dorm.created_at).toLocaleDateString('th-TH') : '-'}</td>
                <td><span className="status-badge pending">Pending</span></td>
                <td><button className="action-btn" onClick={() => handleReviewDorm(dorm)}>ตรวจสอบ</button></td>
              </tr>
            )) : (
              <tr><td colSpan="5" style={{textAlign: 'center'}}>ไม่มีรายการรออนุมัติ</td></tr>
            )}
          </tbody>
        </table>

        <div className="table-footer">
          <span className="entries-info">แสดง {pendingDorms.length} รายการ</span>
          <div className="pagination">
            <button className="page-btn disabled">&lsaquo;</button>
            <button className="page-btn active">1</button>
            <button className="page-btn">2</button>
            <button className="page-btn">3</button>
            <button className="page-btn">&rsaquo;</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;

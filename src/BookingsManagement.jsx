import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import { getAllBookings, getAllUsers, getAllDormitories, getDormitoryDetails } from './services/api';

const BookingsManagementContent = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const [bookingsData, usersData, dormsData] = await Promise.all([
        getAllBookings(),
        getAllUsers().catch(() => []),
        getAllDormitories().catch(() => [])
      ]);
      
      const bookingsArray = Array.isArray(bookingsData) ? bookingsData : (bookingsData.bookings || []);
      const usersArray = Array.isArray(usersData) ? usersData : (usersData.users || []);
      const dormsList = Array.isArray(dormsData) ? dormsData : (dormsData.dormitories || dormsData.data || []);
      
      // User map
      const userMap = {};
      usersArray.forEach(u => {
        userMap[u.id] = `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || u.id;
      });
      
      // Dorm and Room map
      const roomMap = {};
      if (dormsList.length > 0) {
        const detailsPromises = dormsList.map(dorm => getDormitoryDetails(dorm.id).catch(() => null));
        const detailsResults = await Promise.all(detailsPromises);
        
        detailsResults.forEach((detail, index) => {
          if (!detail) return;
          const dormObj = dormsList[index];
          const dormName = dormObj.name || 'ไม่ระบุชื่อหอพัก';
          
          const rooms = detail.rooms || detail.data?.rooms || [];
          rooms.forEach(r => {
            roomMap[r.id] = `${dormName} (ห้อง ${r.room_number || r.room_type || r.id})`;
          });
        });
      }
      
      const mappedBookings = bookingsArray.map(b => ({
        ...b,
        user_display: userMap[b.user_id] || b.user_id,
        room_display: roomMap[b.room_id] || b.room_id
      }));
      
      setBookings(mappedBookings);
    } catch (err) {
      setError(err.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="content-area">
      <div className="page-header">
        <h2>รายการจองทั้งหมด (Bookings)</h2>
        <p>ตรวจสอบและจัดการสถานะการจองและการชำระเงิน</p>
      </div>

      <div className="table-container">
        {error && <div style={{ color: 'red', margin: '1rem 0' }}>{error}</div>}
        {loading ? (
          <p>กำลังโหลดข้อมูล...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>รหัสการจอง</th>
                <th>ผู้จอง</th>
                <th>หอพัก / ห้อง</th>
                <th>วันที่เข้าพัก</th>
                <th>สถานะ</th>
                <th>ยอดชำระ</th>
                <th>หลักฐานการโอน (สลิป)</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.user_display || b.user_id}</td>
                  <td>{b.room_display || b.room_id}</td>
                  <td>{new Date(b.move_in_date).toLocaleDateString('th-TH')}</td>
                  <td>
                    <span className={`status-badge ${b.status === 'pending_payment' ? 'pending' : 'active'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td>{b.total_amount?.toLocaleString()} บาท</td>
                  <td>
                    {b.payment_slip || b.slip_image || b.slip_image_url || b.payment_slip_url ? (
                      <a href={b.payment_slip || b.slip_image || b.slip_image_url || b.payment_slip_url} target="_blank" rel="noopener noreferrer" title="คลิกเพื่อดูรูปเต็ม">
                        <img 
                          src={b.payment_slip || b.slip_image || b.slip_image_url || b.payment_slip_url} 
                          alt="Slip" 
                          style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }} 
                        />
                      </a>
                    ) : (
                      <span style={{ color: '#999', fontSize: '0.9em' }}>ไม่มีสลิป</span>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" style={{textAlign: 'center'}}>ไม่มีรายการจอง</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default BookingsManagementContent;

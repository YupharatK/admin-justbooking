import React, { useState, useEffect } from 'react';
import './UserAccounts.css'; // Reuse table and modal styles
import { getAllDormitories, getDormitoryDetails, getAllBookings } from './services/api';

const DormitoryManagementContent = () => {
  const [dorms, setDorms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDorms = async () => {
    try {
      setLoading(true);
      const data = await getAllDormitories();
      let dormsList = Array.isArray(data) ? data : (data.dormitories || data.data || []);
      
      // Fetch bookings to calculate booked rooms
      const bookingsData = await getAllBookings().catch(() => ({ bookings: [] }));
      const allBookings = bookingsData.bookings || [];
      const activeBookings = allBookings.filter(b => ['confirmed', 'paid', 'pending_payment', 'pending_owner_approval'].includes(b.status));

      // Fetch details for each dorm to calculate available rooms
      const detailsPromises = dormsList.map(dorm => 
        dorm.status === 'approved' 
          ? getDormitoryDetails(dorm.id).catch(() => null) 
          : Promise.resolve(null)
      );
      const detailsResults = await Promise.all(detailsPromises);

      dormsList = dormsList.map((dorm, index) => {
        const dormName = dorm.name;
        // Count active bookings for this dorm
        const bookedCount = activeBookings.filter(b => b.dormitory_name === dormName).length;
        
        let availableCount = 0;
        const detail = detailsResults[index];
        if (detail && Array.isArray(detail.rooms)) {
          availableCount = detail.rooms.reduce((sum, room) => sum + (room.available_count || 0), 0);
        }

        return {
          ...dorm,
          bookedCount,
          availableCount
        };
      });

      setDorms(dormsList);
    } catch (err) {
      console.error('Failed to fetch dormitories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDorms();
  }, []);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDorm, setSelectedDorm] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const openViewModal = (dorm) => {
    setSelectedDorm(dorm);
    setIsViewModalOpen(true);
  };

  const openEditModal = (dorm) => {
    setSelectedDorm(dorm);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (dorm) => {
    setSelectedDorm(dorm);
    setIsDeleteModalOpen(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    alert('ระบบยังไม่รองรับการแก้ไขข้อมูลหอพักโดยตรงผ่านหน้านี้ (ใช้หน้ารออนุมัติเพื่ออนุมัติ/ปฏิเสธ)');
    setIsEditModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    alert('ระบบยังไม่รองรับการลบหอพักถาวรผ่านหน้านี้');
    setIsDeleteModalOpen(false);
  };

  const filteredDorms = dorms.filter(dorm => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return dorm.status === 'approved';
    if (activeTab === 'suspended') return dorm.status === 'suspended' || dorm.status === 'inactive';
    return true;
  });

  return (
    <div className="content-area">
      <div className="page-header">
        <h2>การจัดการหอพักทั้งหมด</h2>
        <p>แสดงรายชื่อหอพักและข้อมูลของเจ้าของหอพักทั้งหมดที่เปิดใช้งานอยู่ในระบบ</p>
      </div>

      <div className="table-container">
        <div className="filter-tabs">
          <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>ทั้งหมด</button>
          <button className={`tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>เปิดใช้งาน</button>
          <button className={`tab ${activeTab === 'suspended' ? 'active' : ''}`} onClick={() => setActiveTab('suspended')}>ระงับชั่วคราว</button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ชื่อหอพัก</th>
              <th>ชื่อเจ้าของ</th>
              <th>สถานะห้องพัก</th>
              <th>สถานะ</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{textAlign: 'center'}}>กำลังโหลดข้อมูล...</td></tr>
            ) : error ? (
              <tr><td colSpan="5" style={{textAlign: 'center', color: 'red'}}>{error}</td></tr>
            ) : filteredDorms.map(dorm => (
              <tr key={dorm.id}>
                <td>
                  <div className="dorm-info">
                    <div className="dorm-img" style={{ width: '40px', height: '40px', borderRadius: '6px' }}>
                      {dorm.cover_image_url && <img src={dorm.cover_image_url} alt="" style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px'}}/>}
                    </div>
                    <div>
                      <div className="dorm-name" style={{ fontSize: '0.95rem' }}>{dorm.name}</div>
                      <div className="dorm-location">{dorm.address}</div>
                    </div>
                  </div>
                </td>
                <td>{dorm.owner_id}</td>
                <td>
                  <div style={{ fontSize: '0.85rem' }}>
                    <div style={{ color: '#ef4444', marginBottom: '2px' }}>จองแล้ว: {dorm.bookedCount || 0} ห้อง</div>
                    <div style={{ color: '#10b981' }}>ว่าง: {dorm.status === 'approved' ? (dorm.availableCount || 0) : '-'} ห้อง</div>
                  </div>
                </td>
                <td>
                  <span className={`status-text ${dorm.status === 'approved' ? 'active' : dorm.status === 'pending' ? 'pending' : 'suspended'}`}>
                    <span className="dot"></span> {dorm.status}
                  </span>
                </td>
                <td>
                  <div className="action-links">
                    <button className="btn-edit" onClick={() => openViewModal(dorm)} style={{ color: '#10b981' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                      ดูข้อมูล
                    </button>
                    <button className="btn-edit" onClick={() => openEditModal(dorm)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      แก้ไข
                    </button>
                    <button className="btn-delete" onClick={() => openDeleteModal(dorm)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                      ลบ
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Details Modal */}
      {isViewModalOpen && selectedDorm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>รายละเอียดหอพัก</h3>
            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ width: '80px', height: '80px', backgroundColor: '#e2e8f0', borderRadius: '8px', backgroundImage: `url(${selectedDorm.cover_image_url || ''})`, backgroundSize: 'cover' }}></div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1.2rem' }}>{selectedDorm.name}</h4>
                <p style={{ margin: '0.25rem 0 0 0', color: '#64748b' }}>{selectedDorm.address}</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <p style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.9rem' }}>ID เจ้าของหอพัก</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{selectedDorm.owner_id}</p>
              </div>
              <div>
                <p style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.9rem' }}>สถานะ</p>
                <p style={{ margin: 0, fontWeight: 500, color: selectedDorm.status === 'approved' ? '#22c55e' : '#ef4444' }}>{selectedDorm.status}</p>
              </div>
              <div>
                <p style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.9rem' }}>สิ่งอำนวยความสะดวก</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{selectedDorm.facilities || '-'}</p>
              </div>
              <div>
                <p style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.9rem' }}>กฎระเบียบ</p>
                <p style={{ margin: 0, fontWeight: 500 }}>{selectedDorm.rules || '-'}</p>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-cancel" onClick={() => setIsViewModalOpen(false)}>ปิด</button>
              <button type="button" className="btn-save" onClick={() => { setIsViewModalOpen(false); openEditModal(selectedDorm); }}>แก้ไขข้อมูล</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && selectedDorm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>แก้ไขข้อมูลหอพัก</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>ชื่อหอพัก</label>
                <input 
                  type="text" 
                  value={selectedDorm.name || ''} 
                  disabled
                />
              </div>
              <div className="form-group">
                <label>สถานที่ตั้ง</label>
                <input 
                  type="text" 
                  value={selectedDorm.address || ''} 
                  disabled
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>ID เจ้าของ</label>
                  <input 
                    type="text" 
                    value={selectedDorm.owner_id || ''} 
                    disabled
                  />
                </div>
                <div className="form-group">
                  <label>สถานะ</label>
                  <select 
                    value={selectedDorm.status}
                    disabled
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsEditModalOpen(false)}>ยกเลิก</button>
                <button type="submit" className="btn-save">บันทึกข้อมูล</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && selectedDorm && (
        <div className="modal-overlay">
          <div className="modal-content delete-modal">
            <div className="delete-icon-large">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
            <h3>ยืนยันการลบหอพัก?</h3>
            <p>คุณแน่ใจหรือไม่ว่าต้องการลบ <strong>{selectedDorm.name}</strong> ออกจากระบบ? การกระทำนี้ไม่สามารถเรียกคืนได้</p>
            <div className="modal-actions center">
              <button type="button" className="btn-cancel" onClick={() => setIsDeleteModalOpen(false)}>ยกเลิก</button>
              <button type="button" className="btn-danger" onClick={handleDeleteConfirm}>ใช่, ลบเนื้อหา</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DormitoryManagementContent;

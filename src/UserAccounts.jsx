import React, { useState, useEffect } from 'react';
import './UserAccounts.css';
import { getAllUsers, updateUserStatus } from './services/api';

const UserAccountsContent = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      // Filter out 'admin' role if needed, or keep all
      // The API returns users list in data or data.users
      const userList = Array.isArray(data) ? data : (data.users || []);
      setUsers(userList.filter(u => u.role !== 'admin'));
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openEditModal = (user) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateUserStatus(selectedUser.id, selectedUser.status);
      alert('บันทึกข้อมูลเรียบร้อยแล้ว');
      fetchUsers(); // Refresh data
      setIsEditModalOpen(false);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeleteConfirm = () => {
    // There is no DELETE API specified in requirements, only PATCH status.
    // So we might just change status to 'suspended' or inactive instead of deleting.
    alert('ระบบยังไม่รองรับการลบผู้ใช้ถาวร');
    setIsDeleteModalOpen(false);
  };

  const totalUsersCount = users.length;
  const ownerCount = users.filter(u => u.role === 'owner').length;
  const memberCount = users.filter(u => u.role !== 'owner').length;
  const suspendedCount = users.filter(u => u.status === 'suspended').length;

  const filteredUsers = users.filter(user => {
    if (activeTab === 'all') return true;
    if (activeTab === 'member') return user.role !== 'owner';
    if (activeTab === 'owner') return user.role === 'owner';
    return true;
  });

  return (
    <div className="content-area">
      <div className="page-header">
        <h2>การจัดการบัญชีใช้งาน</h2>
        <p>บริหารจัดการข้อมูลและบทบาทของสมาชิกทั้งหมดในระบบ</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid user-stats">
        <div className="stat-card">
          <p className="stat-label">ผู้ใช้งานทั้งหมด</p>
          <div className="stat-val-row">
            <h2 className="stat-value">{totalUsersCount}</h2>
            <span className="stat-badge success">+12%</span>
          </div>
        </div>
        
        <div className="stat-card">
          <p className="stat-label">เจ้าของหอพัก</p>
          <div className="stat-val-row">
            <h2 className="stat-value">{ownerCount}</h2>
            <div className="stat-icon-small blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><line x1="9" y1="4" x2="9" y2="20"></line></svg>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <p className="stat-label">สมาชิก</p>
          <div className="stat-val-row">
            <h2 className="stat-value">{memberCount}</h2>
            <div className="stat-icon-small green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <p className="stat-label">บัญชีที่ถูกระงับ</p>
          <div className="stat-val-row">
            <h2 className="stat-value text-red">{suspendedCount}</h2>
            <div className="stat-icon-small red">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="table-container">
        <div className="filter-tabs">
          <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>ทั้งหมด</button>
          <button className={`tab ${activeTab === 'member' ? 'active' : ''}`} onClick={() => setActiveTab('member')}>สมาชิก</button>
          <button className={`tab ${activeTab === 'owner' ? 'active' : ''}`} onClick={() => setActiveTab('owner')}>เจ้าของหอพัก</button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ชื่อผู้ใช้งาน</th>
              <th>อีเมล</th>
              <th>บทบาท</th>
              <th>วันที่ลงทะเบียน</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{textAlign: 'center'}}>กำลังโหลดข้อมูล...</td></tr>
            ) : error ? (
              <tr><td colSpan="6" style={{textAlign: 'center', color: 'red'}}>{error}</td></tr>
            ) : filteredUsers.map(user => (
              <tr key={user.id}>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">{user.profile_image_url ? <img src={user.profile_image_url} alt=""/> : <span className="initial">{(user.first_name || 'U').charAt(0)}</span>}</div>
                    <div>
                      <div className="user-name">{user.first_name} {user.last_name}</div>
                      <div className="user-uid">ID: {user.id}</div>
                    </div>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role === 'owner' ? 'owner' : 'member'}`}>{user.role}</span>
                </td>
                <td>{user.created_at ? new Date(user.created_at).toLocaleDateString('th-TH') : '-'}</td>
                <td>
                  <span className={`status-text ${user.status === 'active' ? 'active' : 'suspended'}`}>
                    <span className="dot"></span> {user.status}
                  </span>
                </td>
                <td>
                  <div className="action-links">
                    <button className="btn-edit" onClick={() => openEditModal(user)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      แก้ไข
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="table-footer">
          <span className="entries-info">แสดงผล 1 ถึง {filteredUsers.length} จากทั้งหมด {totalUsersCount} รายการ</span>
          <div className="pagination">
            <button className="page-btn disabled">&lsaquo;</button>
            <button className="page-btn active">1</button>
            <button className="page-btn">2</button>
            <button className="page-btn">3</button>
            <span className="ellipsis">...</span>
            <button className="page-btn">129</button>
            <button className="page-btn">&rsaquo;</button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>แก้ไขข้อมูลผู้ใช้งาน</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>ชื่อผู้ใช้งาน</label>
                <input 
                  type="text" 
                  value={selectedUser.first_name || ''} 
                  disabled
                />
              </div>
              <div className="form-group">
                <label>อีเมล</label>
                <input 
                  type="email" 
                  value={selectedUser.email} 
                  onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>บทบาท</label>
                <select 
                  value={selectedUser.role}
                  disabled
                >
                  <option value="member">สมาชิก</option>
                  <option value="owner">เจ้าของหอพัก</option>
                </select>
              </div>
              <div className="form-group">
                <label>สถานะ</label>
                <select 
                  value={selectedUser.status}
                  onChange={(e) => setSelectedUser({...selectedUser, status: e.target.value})}
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="suspended">Suspended</option>
                </select>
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
      {isDeleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content delete-modal">
            <div className="delete-icon-large">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
            <h3>ยืนยันการลบผู้ใช้?</h3>
            <p>คุณแน่ใจหรือไม่ว่าต้องการลบผู้ใช้ <strong>{selectedUser.name}</strong>? การกระทำนี้ไม่สามารถเรียกคืนได้</p>
            <div className="modal-actions center">
              <button type="button" className="btn-cancel" onClick={() => setIsDeleteModalOpen(false)}>ยกเลิก</button>
              <button type="button" className="btn-danger" onClick={handleDeleteConfirm}>ใช่, ลบเลย</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserAccountsContent;

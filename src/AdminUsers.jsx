import React, { useState, useEffect } from 'react';
import './UserAccounts.css'; // Reusing table and modal styles
import { getAllUsers, updateUserStatus } from './services/api';

const AdminUsersContent = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '', role: 'Manager', status: 'ใช้งานอยู่' });

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      const userList = Array.isArray(data) ? data : (data.users || []);
      setAdmins(userList.filter(u => u.role === 'admin'));
    } catch (err) {
      setError(err.message || 'Failed to load admins');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setNewAdmin({ name: '', email: '', password: '', role: 'Manager', status: 'active' });
    setIsAddModalOpen(true);
  };

  const openEditModal = (admin) => {
    setSelectedAdmin(admin);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (admin) => {
    setSelectedAdmin(admin);
    setIsDeleteModalOpen(true);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    alert('ระบบยังไม่รองรับการเพิ่มผู้ดูแลระบบผ่านหน้าต่างนี้');
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateUserStatus(selectedAdmin.id, selectedAdmin.status);
      alert('บันทึกข้อมูลเรียบร้อยแล้ว');
      fetchAdmins();
      setIsEditModalOpen(false);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeleteConfirm = () => {
    alert('ระบบยังไม่รองรับการลบผู้ใช้ถาวร');
    setIsDeleteModalOpen(false);
  };

  return (
    <div className="content-area">
      <div className="page-header">
        <h2>รายการผู้ดูแลระบบ (Admin Users)</h2>
        <p>หน้าจอสำหรับจัดการสิทธิ์หรือแสดงรายชื่อของแอดมินผู้ดูแลระบบร่วมกันภายในแพลตฟอร์ม</p>
      </div>

      <div className="table-container" style={{ marginTop: '2rem' }}>
        <div className="table-header">
          <div>
            <h3>แอดมินทั้งหมดในระบบ</h3>
          </div>
          <button className="btn-save" onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            เพิ่มผู้ดูแลระบบ
          </button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ชื่อผู้ดูแลระบบ</th>
              <th>อีเมล</th>
              <th>บทบาท (Role)</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{textAlign: 'center'}}>กำลังโหลดข้อมูล...</td></tr>
            ) : error ? (
              <tr><td colSpan="5" style={{textAlign: 'center', color: 'red'}}>{error}</td></tr>
            ) : admins.map(admin => (
              <tr key={admin.id}>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">{admin.profile_image_url ? <img src={admin.profile_image_url} alt=""/> : <span className="initial">{(admin.first_name || 'A').charAt(0)}</span>}</div>
                    <div>
                      <div className="user-name">{admin.first_name} {admin.last_name}</div>
                      <div className="user-uid">ID: {admin.id}</div>
                    </div>
                  </div>
                </td>
                <td>{admin.email}</td>
                <td>
                  <span className={`role-badge owner`}>admin</span>
                </td>
                <td>
                  <span className={`status-text ${admin.status === 'active' ? 'active' : 'suspended'}`}>
                    <span className="dot"></span> {admin.status}
                  </span>
                </td>
                <td>
                  <div className="action-links">
                    <button className="btn-edit" onClick={() => openEditModal(admin)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      แก้ไข
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>เพิ่มผู้ดูแลระบบ</h3>
            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label>ชื่อผู้ดูแลระบบ</label>
                <input 
                  type="text" 
                  value={newAdmin.name} 
                  onChange={(e) => setNewAdmin({...newAdmin, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>อีเมล</label>
                <input 
                  type="email" 
                  value={newAdmin.email} 
                  onChange={(e) => setNewAdmin({...newAdmin, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>รหัสผ่าน</label>
                <input 
                  type="password" 
                  value={newAdmin.password} 
                  onChange={(e) => setNewAdmin({...newAdmin, password: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>บทบาท (Role)</label>
                <select 
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({...newAdmin, role: e.target.value})}
                >
                  <option value="Manager">Manager</option>
                  <option value="Moderator">Moderator</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label>สถานะ</label>
                <select 
                  value={newAdmin.status}
                  onChange={(e) => setNewAdmin({...newAdmin, status: e.target.value})}
                >
                  <option value="ใช้งานอยู่">ใช้งานอยู่</option>
                  <option value="ระงับการใช้งาน">ระงับการใช้งาน</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsAddModalOpen(false)}>ยกเลิก</button>
                <button type="submit" className="btn-save">เพิ่มผู้ดูแลระบบ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && selectedAdmin && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>แก้ไขข้อมูลผู้ดูแลระบบ</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>ชื่อผู้ดูแลระบบ</label>
                <input 
                  type="text" 
                  value={selectedAdmin.first_name || ''} 
                  disabled
                />
              </div>
              <div className="form-group">
                <label>อีเมล</label>
                <input 
                  type="email" 
                  value={selectedAdmin.email} 
                  onChange={(e) => setSelectedAdmin({...selectedAdmin, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>บทบาท (Role)</label>
                <select 
                  value={selectedAdmin.role}
                  disabled
                >
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label>สถานะ</label>
                <select 
                  value={selectedAdmin.status}
                  onChange={(e) => setSelectedAdmin({...selectedAdmin, status: e.target.value})}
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
      {isDeleteModalOpen && selectedAdmin && (
        <div className="modal-overlay">
          <div className="modal-content delete-modal">
            <div className="delete-icon-large">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
            <h3>ยืนยันการลบผู้ดูแลระบบ?</h3>
            <p>คุณแน่ใจหรือไม่ว่าต้องการลบสิทธิ์ <strong>{selectedAdmin.name}</strong> ออกจากระบบ? การกระทำนี้ไม่สามารถเรียกคืนได้</p>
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

export default AdminUsersContent;

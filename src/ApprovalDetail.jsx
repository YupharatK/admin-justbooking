import React, { useState, useEffect } from 'react';
import './ApprovalDetail.css';
import { approveDormitory, rejectDormitory, getDormitoryDetails, getSignedDocuments } from './services/api';

const ApprovalDetailContent = ({ setCurrentPage, selectedDorm }) => {
  const [status, setStatus] = useState('pending'); // pending, approved, rejected
  const [loading, setLoading] = useState(false);
  const [detailedDorm, setDetailedDorm] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [signedDocs, setSignedDocs] = useState(null);

  useEffect(() => {
    if (selectedDorm && selectedDorm.id) {
      fetchDetails();
    }
  }, [selectedDorm]);

  const fetchDetails = async () => {
    try {
      const data = await getDormitoryDetails(selectedDorm.id);
      if (data && data.dormitory) {
        setDetailedDorm(data.dormitory);
      }
      if (data && Array.isArray(data.rooms)) {
        setRooms(data.rooms);
      }
    } catch (err) {
      console.error('Failed to fetch dorm details:', err);
    }

    // Fetch signed documents
    try {
      console.log("==> Fetching signed docs for ID:", selectedDorm.id);
      const docsData = await getSignedDocuments(selectedDorm.id);
      console.log("==> Received docsData:", docsData);
      if (docsData) {
        setSignedDocs(docsData);
      } else {
        console.log("==> docsData is empty/falsy");
        setSignedDocs({ error: 'No data returned' });
      }
    } catch (e) {
      console.error('==> Failed to fetch signed documents:', e);
      setSignedDocs({ error: e.message || 'API Error' });
    }
  };

  const dormData = detailedDorm || selectedDorm;

  if (!selectedDorm) {
    return (
      <div className="content-area approval-detail-container">
        <p>ไม่พบข้อมูลหอพักที่เลือก กรุณากลับไปเลือกใหม่</p>
        <button className="back-btn" onClick={() => setCurrentPage('dashboard')}>&larr; กลับหน้าหลัก</button>
      </div>
    );
  }

  const handleApprove = async () => {
    if (!window.confirm('คุณต้องการอนุมัติหอพักนี้ใช่หรือไม่?')) return;
    try {
      setLoading(true);
      await approveDormitory(selectedDorm.id);
      setStatus('approved');
      alert('อนุมัติหอพักนี้เรียบร้อยแล้ว');
      setCurrentPage('dashboard');
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    const reason = window.prompt('กรุณาระบุเหตุผลที่ปฏิเสธ:');
    if (reason === null) return; // user cancelled

    try {
      setLoading(true);
      await rejectDormitory(selectedDorm.id, reason || 'ข้อมูลไม่ครบถ้วน');
      setStatus('rejected');
      alert('ปฏิเสธคำขอเรียบร้อยแล้ว');
      setCurrentPage('dashboard');
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="content-area approval-detail-container">
      <div className="detail-header">
        <button className="back-btn" onClick={() => setCurrentPage('dashboard')}>
          &larr; กลับหน้าหลัก
        </button>
        <div className="header-title-wrapper">
          <h2>ตรวจสอบข้อมูลหอพักใหม่</h2>
          <span className="status-badge pending">รอตรวจสอบ (Pending)</span>
        </div>
      </div>

      <div className="detail-grid">
        {/* Left Column: Images & Map */}
        <div className="detail-left">
          <div className="card image-gallery">
            <h3>รูปภาพหอพัก</h3>
            <div className="main-image">
              <div className="image-placeholder main" style={dormData.cover_image_url ? {backgroundImage: `url(${dormData.cover_image_url})`, backgroundSize: 'cover', backgroundPosition: 'center'} : {}}>
                {!dormData.cover_image_url && (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    <span>ภาพหลัก (ด้านหน้าหอพัก)</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="card location-map">
            <h3>พิกัดสถานที่ตั้ง</h3>
            <p className="address-text">{dormData.address}</p>
            {dormData.latitude && dormData.longitude ? (
              <div className="map-container" style={{ marginTop: '1rem' }}>
                <iframe
                  title="Dormitory Location"
                  width="100%"
                  height="250"
                  style={{ border: 0, borderRadius: '8px' }}
                  loading="lazy"
                  allowFullScreen
                  src={`https://maps.google.com/maps?q=${dormData.latitude},${dormData.longitude}&hl=th&z=15&output=embed`}
                ></iframe>
                <div style={{ textAlign: 'center', marginTop: '0.5rem', color: '#64748b', fontSize: '0.9rem' }}>
                  พิกัด ({dormData.latitude}, {dormData.longitude})
                </div>
              </div>
            ) : (
              <div className="map-placeholder">
                <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                <span>ไม่มีข้อมูลพิกัด</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Info & Actions */}
        <div className="detail-right">
          <div className="card general-info">
            <h3>ข้อมูลทั่วไป (General Information)</h3>
            <div className="info-row">
              <span className="info-label">ชื่อหอพัก:</span>
              <span className="info-value highlight">{dormData.name}</span>
            </div>
            <div className="info-row">
              <span className="info-label">เจ้าของหอพัก (ID):</span>
              <span className="info-value">{dormData.owner_id}</span>
            </div>
            <div className="info-row">
              <span className="info-label">ที่อยู่:</span>
              <span className="info-value">{dormData.address}</span>
            </div>
            <div className="info-row">
              <span className="info-label">วันที่ส่งคำขอ:</span>
              <span className="info-value">{dormData.created_at ? new Date(dormData.created_at).toLocaleString('th-TH') : '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">กฎระเบียบ:</span>
              <span className="info-value" style={{whiteSpace: 'pre-line'}}>{dormData.rules || '-'}</span>
            </div>
          </div>

          <div className="card owner-info">
            <h3>ข้อมูลเจ้าของหอพัก (Owner Information)</h3>
            <div className="info-row">
              <span className="info-label">ชื่อ-นามสกุล:</span>
              <span className="info-value">{dormData.first_name} {dormData.last_name}</span>
            </div>
            <div className="info-row">
              <span className="info-label">อีเมล:</span>
              <span className="info-value">{dormData.email || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">เบอร์โทรศัพท์:</span>
              <span className="info-value">{dormData.phone || '-'}</span>
            </div>
          </div>

          <div className="card facilities-info">
            <h3>สิ่งอำนวยความสะดวก (Facilities)</h3>
            <div className="facilities-tags">
              {Array.isArray(dormData.facilities) && dormData.facilities.length > 0 ? dormData.facilities.map((fac, idx) => (
                <span className="tag" key={idx}>{fac}</span>
              )) : (
                <span className="tag">ไม่มีข้อมูล</span>
              )}
            </div>
          </div>

          <div className="card documents-info">
            <h3>เอกสารประกอบการพิจารณา (Verification Documents)</h3>
            {signedDocs ? (
              signedDocs.error ? (
                <p style={{ color: '#ef4444', fontStyle: 'italic', marginTop: '12px' }}>
                  ไม่สามารถโหลดเอกสารได้: {signedDocs.error}
                </p>
              ) : (
                <div className="docs-container" style={{ display: 'flex', gap: '16px', marginTop: '12px', flexWrap: 'wrap' }}>
                  {signedDocs.ownerIdCardUrl && (
                    <div className="doc-item" style={{ flex: '1', minWidth: '200px', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                      <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#1e293b' }}>รูปบัตรประชาชน</p>
                      <a href={signedDocs.ownerIdCardUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textDecoration: 'none' }}>
                        <img src={signedDocs.ownerIdCardUrl} alt="ID Card" style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
                        <div style={{ textAlign: 'center', marginTop: '8px', color: '#3b82f6', fontSize: '14px', fontWeight: '500' }}>ดูรูปภาพเต็ม</div>
                      </a>
                    </div>
                  )}
                  {signedDocs.dormDocumentUrl && (
                    <div className="doc-item" style={{ flex: '1', minWidth: '200px', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                      <p style={{ margin: '0 0 12px 0', fontWeight: 'bold', color: '#1e293b', alignSelf: 'flex-start' }}>เอกสารหอพัก (PDF)</p>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5" style={{ width: '48px', height: '48px', marginBottom: '12px' }}>
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                        <polyline points="10 9 9 9 8 9"></polyline>
                      </svg>
                      <a href={signedDocs.dormDocumentUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', padding: '8px 16px', backgroundColor: '#3b82f6', color: 'white', textDecoration: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: '500' }}>
                        เปิดดูเอกสาร PDF
                      </a>
                    </div>
                  )}
                  {!signedDocs.ownerIdCardUrl && !signedDocs.dormDocumentUrl && (
                    <p style={{ color: '#64748b', fontStyle: 'italic', marginTop: '12px' }}>ไม่พบข้อมูลเอกสารในระบบ</p>
                  )}
                </div>
              )
            ) : (
              <p style={{ color: '#64748b', fontStyle: 'italic', marginTop: '12px' }}>กำลังโหลดหรือไม่มีเอกสารแนบ</p>
            )}
          </div>

          <div className="approval-actions">
            <button className="btn-reject" onClick={handleReject} disabled={loading}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              ปฏิเสธข้อมูล (Reject)
            </button>
            <button className="btn-approve" onClick={handleApprove} disabled={loading}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              อนุมัติขึ้นระบบ (Approve)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovalDetailContent;

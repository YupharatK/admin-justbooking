import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import { getAllDormitories, getDormitoryDetails, hideReview } from './services/api';

const ReviewsManagementContent = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      
      // 1. Get all dorms
      const dormsData = await getAllDormitories();
      const dormsList = Array.isArray(dormsData) ? dormsData : (dormsData?.dormitories || dormsData?.data || []);
      
      if (!dormsList || dormsList.length === 0) {
        setReviews([]);
        setLoading(false);
        return;
      }
      
      // 2. Fetch details for each dorm to get reviews
      let allReviews = [];
      const detailsPromises = dormsList.map(dorm => getDormitoryDetails(dorm.id || dorm._id).catch(e => {
        console.error('Error fetching dorm detail for id:', dorm.id, e);
        return null;
      }));
      const detailsResults = await Promise.all(detailsPromises);
      
      // 3. Extract and combine reviews
      detailsResults.forEach((detail, index) => {
        if (!detail) return;
        
        // Try to find reviews anywhere in the detail object
        let reviewsArray = [];
        const dormDetails = detail?.data || detail?.dormitory || detail;
        
        if (Array.isArray(dormDetails.reviews)) {
          reviewsArray = dormDetails.reviews;
        } else if (Array.isArray(detail?.data?.dormitory?.reviews)) {
          reviewsArray = detail.data.dormitory.reviews;
        } else if (Array.isArray(detail.reviews)) {
          reviewsArray = detail.reviews;
        }

        if (reviewsArray.length > 0) {
          const dormObj = dormsList[index];
          const dormName = dormDetails?.name || detail?.data?.dormitory?.name || dormObj?.name || detail?.name || 'ไม่ระบุ';
          const reviewsWithDormInfo = reviewsArray.map(r => ({
            ...r,
            dormitory_name: r.dormitory_name || dormName,
            dormitory_id: dormObj?.id || dormObj?._id
          }));
          allReviews = [...allReviews, ...reviewsWithDormInfo];
        }
      });
      
      // Sort reviews by created_at descending if possible
      allReviews.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      
      setReviews(allReviews);
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleHideReview = async (reviewId) => {
    if (!window.confirm('คุณต้องการซ่อนรีวิวนี้ใช่หรือไม่? รีวิวนี้จะไม่แสดงให้ผู้ใช้งานทั่วไปเห็นอีก')) return;
    
    try {
      await hideReview(reviewId);
      alert('ซ่อนรีวิวเรียบร้อยแล้ว');
      // Refresh the reviews list
      fetchReviews();
    } catch (err) {
      alert(`ไม่สามารถซ่อนรีวิวได้: ${err.message}`);
    }
  };


  return (
    <div className="content-area">
      <div className="page-header">
        <h2>การจัดการรีวิว (Reviews)</h2>
        <p>รายการรีวิวทั้งหมดจากผู้ใช้งาน</p>
      </div>

      <div className="table-container">
        {loading ? (
          <p>กำลังโหลดข้อมูล...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>รหัสรีวิว</th>
                <th>ผู้เขียนรีวิว</th>
                <th>หอพัก</th>
                <th>คะแนน (Rating)</th>
                <th>ความคิดเห็น</th>
                <th>สถานะ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {reviews.length > 0 ? reviews.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.user_id}</td>
                  <td>{r.dormitory_name || r.dormitory_id || 'ไม่ระบุ'}</td>
                  <td>{r.rating} / 5</td>
                  <td>{r.comment}</td>
                  <td>
                    <span className={`status-badge ${r.status === 'hidden' ? 'rejected' : 'approved'}`}>
                      {r.status === 'hidden' ? 'ซ่อน' : 'แสดงปกติ'}
                    </span>
                  </td>
                  <td>
                    {r.status !== 'hidden' && (
                      <button 
                        onClick={() => handleHideReview(r.id)}
                        style={{ padding: '4px 8px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                      >
                        ซ่อนรีวิว
                      </button>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" style={{textAlign: 'center'}}>ไม่มีข้อมูลรีวิว</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ReviewsManagementContent;

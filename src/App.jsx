import { useState } from 'react'
import './App.css'
import DashboardContent from './Dashboard'
import UserAccountsContent from './UserAccounts'
import DormitoryManagementContent from './DormitoryManagement'
import ApprovalDetailContent from './ApprovalDetail'
import AdminUsersContent from './AdminUsers'
import Layout from './Layout'
import { loginAdmin } from './services/api'
// Placeholder imports for components that will be created
import BookingsManagementContent from './BookingsManagement'
import ReviewsManagementContent from './ReviewsManagement'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('adminToken'))
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [selectedDorm, setSelectedDorm] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    setIsLoggedIn(false)
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setLoginError('')
    setIsLoading(true)
    try {
      const data = await loginAdmin(email, password)
      if (data && data.token) {
        localStorage.setItem('adminToken', data.token)
        setIsLoggedIn(true)
      } else {
        setLoginError('เข้าสู่ระบบไม่สำเร็จ ข้อมูลไม่ถูกต้อง')
      }
    } catch (err) {
      setLoginError(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoggedIn) {
    return (
      <Layout 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        onLogout={handleLogout}
      >
        {currentPage === 'dashboard' && <DashboardContent setCurrentPage={setCurrentPage} setSelectedDorm={setSelectedDorm} />}
        {currentPage === 'userAccounts' && <UserAccountsContent />}
        {currentPage === 'dormitory' && <DormitoryManagementContent />}
        {currentPage === 'approvalDetail' && <ApprovalDetailContent setCurrentPage={setCurrentPage} selectedDorm={selectedDorm} />}
        {currentPage === 'adminUsers' && <AdminUsersContent />}
        {currentPage === 'bookings' && <BookingsManagementContent />}
        {currentPage === 'reviews' && <ReviewsManagementContent />}
      </Layout>
    )
  }

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="logo-container">
          <div className="cursor-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13l2.5 5.5L17 11.5" />
              <path d="M12 2v2" />
              <path d="M4 10h2" />
              <path d="M6 6l1.5 1.5" />
              <path d="M16 4l-1.5 1.5" />
              <path d="M21 14a8 8 0 11-16 0 8 8 0 0116 0z" />
            </svg>
          </div>
          <div className="logo-text">
            <div className="just">JUST</div>
            <div className="booking">BOOKING</div>
          </div>
        </div>
      </div>
      
      <div className="login-right">
        <div className="login-card">
          <h2 className="login-title">เข้าสู่ระบบ</h2>
          
          <form className="login-form" onSubmit={handleLoginSubmit}>
            {loginError && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{loginError}</div>}
            <div className="form-group">
              <label htmlFor="email">อีเมล</label>
              <input 
                type="email" 
                id="email" 
                placeholder="กรอกอีเมล" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">รหัสผ่าน</label>
              <input 
                type="password" 
                id="password" 
                placeholder="กรอกรหัสผ่าน" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <button type="submit" className="login-button" disabled={isLoading}>
              {isLoading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default App

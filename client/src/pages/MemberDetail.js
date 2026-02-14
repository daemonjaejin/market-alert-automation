import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './MemberDetail.css';

function MemberDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'male',
    age: '',
    department: '',
    role: 'member'
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(user);
    fetchMember();
  }, [id]);

  const fetchMember = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/members/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login');
          return;
        }
        throw new Error('회원 정보를 불러오는데 실패했습니다.');
      }
      const data = await response.json();
      setMember(data);
      setFormData({
        name: data.name,
        email: data.email,
        phone: data.phone,
        gender: data.gender,
        age: data.age,
        department: data.department,
        role: data.role
      });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      gender: member.gender,
      age: member.age,
      department: member.department,
      role: member.role
    });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/members/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login');
          return;
        }
        throw new Error('회원 정보 수정에 실패했습니다.');
      }

      setIsEditing(false);
      fetchMember();
      alert('회원 정보가 수정되었습니다.');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('정말로 이 회원을 삭제하시겠습니까?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/members/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login');
          return;
        }
        throw new Error('회원 삭제에 실패했습니다.');
      }

      alert('회원이 삭제되었습니다.');
      navigate('/');
    } catch (err) {
      alert(err.message);
    }
  };

  const getRoleName = (role) => {
    const roleMap = {
      admin: '관리자',
      member: '회원',
      tester: '테스터'
    };
    return roleMap[role] || role;
  };

  const getGenderName = (gender) => {
    return gender === 'male' ? '남성' : '여성';
  };

  const canEdit = () => {
    if (!currentUser || !member) return false;
    // 관리자는 모든 회원 수정 가능
    if (currentUser.role === 'admin') return true;
    // 일반 회원은 본인만 수정 가능
    if (currentUser.role === 'member' && currentUser.email === member.email) return true;
    // 테스터는 수정 불가
    return false;
  };

  const canDelete = () => {
    if (!currentUser || !member) return false;
    // 관리자만 삭제 가능
    return currentUser.role === 'admin';
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>로딩 중...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        <p>{error}</p>
        <button onClick={() => navigate('/')}>목록으로 돌아가기</button>
      </div>
    );
  }

  if (!member) {
    return null;
  }

  return (
    <div className="member-detail-container">
      <div className="header">
        <h1>회원 상세 정보</h1>
        <button className="back-button" onClick={() => navigate('/')}>
          ← 목록으로
        </button>
      </div>

      <div className="detail-content">
        {!isEditing ? (
          <div className="view-mode">
            <div className="info-section">
              <div className="info-row">
                <label>ID</label>
                <span>{member.id}</span>
              </div>
              <div className="info-row">
                <label>이름</label>
                <span>{member.name}</span>
              </div>
              <div className="info-row">
                <label>이메일</label>
                <span>{member.email}</span>
              </div>
              <div className="info-row">
                <label>연락처</label>
                <span>{member.phone}</span>
              </div>
              <div className="info-row">
                <label>성별</label>
                <span>{getGenderName(member.gender)}</span>
              </div>
              <div className="info-row">
                <label>나이</label>
                <span>{member.age}세</span>
              </div>
              <div className="info-row">
                <label>부서</label>
                <span>{member.department}</span>
              </div>
              <div className="info-row">
                <label>권한</label>
                <span className={`role-badge role-${member.role}`}>
                  {getRoleName(member.role)}
                </span>
              </div>
              <div className="info-row">
                <label>생성일</label>
                <span>{new Date(member.createdAt).toLocaleString('ko-KR')}</span>
              </div>
              <div className="info-row">
                <label>수정일</label>
                <span>{new Date(member.updatedAt).toLocaleString('ko-KR')}</span>
              </div>
            </div>

            <div className="button-group">
              {canEdit() && (
                <button className="edit-button" onClick={handleEdit}>
                  수정
                </button>
              )}
              {canDelete() && (
                <button className="delete-button" onClick={handleDelete}>
                  삭제
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="edit-mode">
            <div className="form-section">
              <div className="form-group">
                <label>이름 *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>이메일 *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>연락처</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>성별 *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  required
                >
                  <option value="male">남성</option>
                  <option value="female">여성</option>
                </select>
              </div>
              <div className="form-group">
                <label>나이 *</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  required
                  min="1"
                  max="150"
                />
              </div>
              <div className="form-group">
                <label>부서</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>권한 *</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                >
                  <option value="admin">관리자</option>
                  <option value="member">회원</option>
                  <option value="tester">테스터</option>
                </select>
              </div>
            </div>

            <div className="button-group">
              <button className="save-button" onClick={handleSave}>
                저장
              </button>
              <button className="cancel-button" onClick={handleCancel}>
                취소
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MemberDetail;

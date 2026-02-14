import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './MemberList.css';

function MemberList() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/members', {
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
        throw new Error('회원 목록을 불러오는데 실패했습니다.');
      }
      const data = await response.json();
      setMembers(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMemberClick = (id) => {
    navigate(`/members/${id}`);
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
        <button onClick={fetchMembers}>다시 시도</button>
      </div>
    );
  }

  return (
    <div className="member-list-container">
      <div className="header">
        <h1>회원 목록</h1>
        <p className="total-count">총 {members.length}명</p>
      </div>

      <div className="table-container">
        <table className="member-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>이름</th>
              <th>이메일</th>
              <th>연락처</th>
              <th>성별</th>
              <th>나이</th>
              <th>부서</th>
              <th>권한</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr
                key={member.id}
                onClick={() => handleMemberClick(member.id)}
                className="member-row"
              >
                <td>{member.id}</td>
                <td>{member.name}</td>
                <td>{member.email}</td>
                <td>{member.phone}</td>
                <td>{getGenderName(member.gender)}</td>
                <td>{member.age}세</td>
                <td>{member.department}</td>
                <td>
                  <span className={`role-badge role-${member.role}`}>
                    {getRoleName(member.role)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MemberList;

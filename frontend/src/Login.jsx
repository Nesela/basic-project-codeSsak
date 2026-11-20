import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiLogin }from "./api/authAPI";

import logImage from "./assets/1st_3team_logo.png";

import "./css/login.css";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [LoginError, setLoginError] = useState(false);
  const [NullError, setNullError] = useState(false);

  const navigate = useNavigate();

  const fromLogin = async (e) => {
    e.preventDefault();

    setNullError(false);
    setLoginError(false);

    if (!username || !password) {
      setNullError(true);
      return;
    }

    try {
      const res = await apiLogin(username, password);
      console.log(res);
      navigate("/", {state : {is_admin : res.data.user.is_admin}});
    } catch (e) {
      setLoginError(true);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* 로고 */}
        <img src={logImage} alt="CodeSsak 로고" className="login-logo" />

        <h2 className="login-title">로그인</h2>

        {/* 로그인 폼 */}
        <form onSubmit={fromLogin} className="login-form">
          {/* 아이디 */}
          <div className="login-field">
            <label htmlFor="username">아이디</label>
            <input
              id="username"
              type="text"
              placeholder="아이디를 입력해주세요"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>

          {/* 비밀번호 */}
          <div className="login-field">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              type="password"
              placeholder="비밀번호를 입력해주세요"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {/* 입력값 오류 */}
          {NullError && (
            <p className="login-error">
              아이디와 비밀번호를 모두 입력해주세요.
            </p>
          )}

          {/* 로그인 실패 */}
          {LoginError && (
            <p className="login-error">
              아이디 또는 비밀번호가 올바르지 않습니다.
            </p>
          )}

          {/* 로그인 버튼 */}
          <button type="submit" className="login-submit">
            로그인
          </button>
        </form>

        {/* 하단 링크 */}
        <div className="login-links">
          <Link to="/findUser">아이디/비밀번호 찾기</Link>

          <span className="login-divider">|</span>

          <Link to="/signup">회원가입</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;

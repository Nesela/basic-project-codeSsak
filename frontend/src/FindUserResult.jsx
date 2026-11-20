import React, { useState, useEffect } from "react";
import API from "../src/service/app";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logImage from "../src/assets/1st_3team_logo.png";
import "./css/findUserResult.css";

const FindUserResult = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const username = location.state?.username;
  const type = location.state?.type;

  return (
    <div className="find-result-page">
      <div className="find-result-card">
        <img
          src={logImage}
          alt="코드싹 로고"
          className="find-result-logo"
          onClick={() => navigate("/login")}
        />
        {username && type === "username" && (
          <>
            <div className="find-result-icon">✓</div>

            <h2 className="find-result-title">아이디 찾기 완료</h2>

            <p className="find-result-description">
              회원님의 아이디를 성공적으로 찾았습니다.
            </p>

            <div className="find-result-info">
              <span className="find-result-label">회원님의 아이디</span>

              <strong className="find-result-username">{username}</strong>
            </div>

            <p className="find-result-help"></p>

            <div className="find-result-buttons">
              <button
                className="find-result-login-btn"
                onClick={() => navigate("/login")}
              >
                로그인하기
              </button>

              <button
                className="find-result-password-btn"
                onClick={() =>
                  navigate("/findUser", {
                    state: { find: "password" },
                  })
                }
              >
                비밀번호 찾기
              </button>
            </div>
          </>
        )}
        {!username && type === "username" &&(
          <>
            <div className="find-result-icon find-result-icon-error">✕</div>

            <h2 className="find-result-title">아이디를 확인할 수 없습니다.</h2>

            <p className="find-result-description">
              아이디 찾기를 다시 진행해 주세요.
            </p>

            <div className="find-result-buttons">
              <button
                className="find-result-login-btn"
                onClick={() => navigate("/findUser")}
              >
                아이디 다시 찾기
              </button>

              <button
                className="find-result-password-btn"
                onClick={() => navigate("/login")}
              >
                로그인
              </button>
            </div>
          </>
        )}
        {!username && type === "password" &&(
          <>
            <div className="find-result-icon find-result-icon-error">✕</div>

            <h2 className="find-result-title">회원정보를 확인할 수 없습니다.</h2>

            <p className="find-result-description">
              비밀번호 찾기를 다시 진행해 주세요.
            </p>

            <div className="find-result-buttons">
              <button
                className="find-result-login-btn"
                onClick={() => 
                  navigate("/findUser", {
                    state: {find:"password"}
                  })
                }
              >
                비밀번호 다시 찾기
              </button>

              <button
                className="find-result-password-btn"
                onClick={() => navigate("/login")}
              >
                로그인
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FindUserResult;

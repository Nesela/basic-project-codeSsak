import React, { useState, useEffect } from "react";
import API from "../src/service/app";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logImage from "../src/assets/1st_3team_logo.png";
import { resetPassword } from "./api/authAPI";
import "./css/resetPassword.css";

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [value, setValue] = useState("");
  const [checkvalue, setCheckValue] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const isMatch = checkvalue !== "" && value !== checkvalue;
  const userId = location.state?.userId;
  console.log(userId);
  const save = async () => {
    if (!value || value !== checkvalue) {
      return;
    }
    try {
      const res = await resetPassword(userId, value);
      alert("비밀번호가 변경되었습니다.");
      navigate("/login");
    } catch (error) {
      console.error(error);
      alert("비밀번호 변경에 실패했습니다.");
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-container">
        {/* 코드싹 로고 */}
        <img
          src={logImage}
          alt="코드싹 로고"
          className="reset-logo"
          onClick={() => navigate("/login")}
        />

        {/* 제목 */}
        <h2 className="reset-title">비밀번호 재설정</h2>

        <p className="reset-description">새로운 비밀번호를 입력해 주세요.</p>

        {/* 새 비밀번호 */}
        <div className="reset-field">
          <label htmlFor="new-password">새 비밀번호</label>

          <input
            id="new-password"
            type="password"
            placeholder="새 비밀번호를 입력해 주세요"
            value={value}
            onChange={(e) => {
              const input = e.target.value;
              setValue(input);
              setPasswordError(input.length > 0 && input.length < 8);
            }}
          />
          {passwordError && (
            <p className="reset-error">비밀번호는 8자 이상 입력해야 합니다.</p>
          )}
        </div>

        {/* 새 비밀번호 확인 */}
        <div className="reset-field">
          <label htmlFor="confirm-password">새 비밀번호 확인</label>

          <input
            id="confirm-password"
            type="password"
            placeholder="새 비밀번호를 다시 입력해 주세요"
            value={checkvalue}
            onChange={(e) => setCheckValue(e.target.value)}
          />

          {isMatch && (
            <p className="reset-error">비밀번호가 일치하지 않습니다.</p>
          )}

          {checkvalue && !isMatch && (
            <p className="reset-success">✓ 비밀번호가 일치합니다.</p>
          )}
        </div>

        {/* 저장 버튼 */}
        <button
          type="button"
          className="reset-submit"
          onClick={save}
          disabled={value.length < 8 || !checkvalue || isMatch}
        >
          비밀번호 변경
        </button>

        {/* 하단 링크 */}
        <div className="reset-links">
          <button
            type="button"
            onClick={() =>
              navigate("/findUser", {
                state: { find: "password" },
              })
            }
          >
            비밀번호 다시 찾기
          </button>

          <span className="reset-divider">|</span>

          <button type="button" onClick={() => navigate("/login")}>
            로그인
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;

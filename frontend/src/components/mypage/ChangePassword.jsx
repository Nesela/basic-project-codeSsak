import { use, useState } from "react";
import { changePassword } from "../../api/authAPI";
import { logout } from "../../api/authAPI";
import { useNavigate } from "react-router-dom";
import "../../css/ChangePassword.css";
const ChangePassword = ({ setMenu }) => {
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordCheck, setNewPasswordCheck] = useState("");
  const [errorAllCheck, setErrorAllCheck] = useState(false);
  const [errorPassword, setErrorPassword] = useState(false);
  const [errorLength, setErrorLength] = useState(false);
  const navigate = useNavigate();
  const save = async () => {
    setErrorAllCheck(false);
    setErrorPassword(false);
    setErrorLength(false);
    if (!password.trim() || !newPassword.trim() || !newPasswordCheck.trim()) {
      setErrorAllCheck(true);
      return;
    }
    if (newPassword.length < 8) {
      setErrorLength(true);
      setErrorPassword(true);
      return;
    }

    if (newPassword !== newPasswordCheck) {
      setErrorPassword(true);
      return;
    }

    try {
      const res = await changePassword(password, newPassword);
      await logout();
      navigate("/login");
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <div className="change-password-container">
      <div className="change-password-card">
        <div className="change-password-fields">
          <div className="password-field">
            <label>현재 비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrorAllCheck(false);
              }}
            />
          </div>
          <div className="password-field">
            <label>새로운 비밀번호</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => {
                const v = e.target.value;
                console.log(v);
                setNewPassword(v);
                setErrorLength(v.length > 0 && v.length < 8);
              }}
            />
            {errorLength && (
              <p style={{ color: "red", fontSize: "12px" }}>
                비밀번호는 8자리 이상이어야 합니다.
              </p>
            )}
          </div>
          <div className="password-field">
            <label>새로운 비밀번호 확인</label>
            <input
              type="password"
              value={newPasswordCheck}
              onChange={(e) => {
                const v = e.target.value;
                setNewPasswordCheck(e.target.value);
                setErrorPassword(
                  v.length > 0 &&
                    (newPassword.length < 8 || newPassword !== v),
                );
              }}
            />
            {errorPassword && (
              <p style={{ color: "red", fontSize: "12px" }}>
                {newPassword.length < 8
                  ? "새 비밀번호는 8자리 이상이어야 합니다."
                  : "비밀번호가 일치하지 않습니다."}
              </p>
            )}
            {/* {newPasswordCheck && newPassword !== newPasswordCheck && (
              <p style={{ color: "red", fontSize: "12px" }}>
                비밀번호가 일치하지 않습니다.
              </p>
            )} */}
            {errorAllCheck && (
              <p style={{ color: "red", fontSize: "12px" }}>
                모든 정보를 채워주세요.
              </p>
            )}
          </div>
          <button className="change-password-btn" onClick={save}>
            변경
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;

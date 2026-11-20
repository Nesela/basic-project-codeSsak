import { useState, useEffect } from "react";
import {
  SendCode,
  verifiedCode,
  checkNickname,
  register,
} from "../api/authAPI";
import "../styles/SignupPage.css";
import logImage from "../assets/1st_3team_logo.png";
import { Link, useNavigate } from "react-router-dom";

function SignupPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordCheck, setPasswordCheck] = useState("");
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [nicknameError, setNicknameError] = useState("");
  const [nicknamechecked, setNicknameChecked] = useState(false);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [userType, setUserType] = useState("");
  const [sent, setSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [verifiedNum, setVerifiedNum] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [nicknameLoading, setNicknameLoading] = useState(false);
  const [duplicateNickName, setDuplicateNickName] = useState(false);

  // 인증번호 3분 타이머
  useEffect(() => {
    if (!sent || verified || timeLeft <= 0) return;

    const timer = setTimeout(() => {
      setTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [sent, verified, timeLeft]);

  // 닉네임 중복 검사
  const nicknameCheck = async () => {
    if (nicknameLoading) return;
    if (!nickname.trim()) {
      alert("닉네임을 입력해주세요.");
      return;
    }
    if (/[^a-zA-Z0-9가-힣]/.test(nickname)) {
      setNicknameError("닉네임에는 특수문자를 사용할 수 없습니다.");
      return;
    }
    setNicknameChecked(false);
    setNicknameLoading(true);
    try {
      const res = await checkNickname(nickname);
      console.log(res.success);
      if (res.success) {
        setNicknameChecked(true);
        setDuplicateNickName(false);
      } else {
        setNicknameChecked(false);
        setDuplicateNickName(true);
        setNicknameError("이미 존재하는 닉네임입니다.");
      }
    } catch (error) {
      const status = error.response?.status;
      const serverError = error.response?.data?.error;

      if (status === 409) {
        setNicknameChecked(false);
        setDuplicateNickName(true);
        setNicknameError(serverError || "이미 존재하는 닉네임입니다.");
        return;
      }

      alert("닉네임 중복 확인 중 오류가 발생했습니다.");
    } finally {
      setNicknameLoading(false);
    }
  };

  function phoneNumberCheck(phone) {
    const regex = /^0\d{8,10}$/;
    return regex.test(phone);
  }

  // 인증번호 발송
  const sendCode = async (phone) => {
    if (!phone.trim()) {
      alert("전화번호를 입력해주세요.");
      return;
    }
    if (!phoneNumberCheck(phone)) {
      alert("올바른 전화번호를 입력해주세요.");
      return;
    }

    setSent(false);
    setVerified(false);
    setVerifiedNum("");

    try {
      const res = await SendCode(phone);
      setSent(true);
      setTimeLeft(180);
    } catch (error) {
      console.log(error);
      alert("인증번호 발송 실패");
    }
  };

  // 인증번호 확인
  const verifyCode = async (verifiedNum, phone) => {
    if (timeLeft <= 0) {
      alert("인증시간이 만료되었습니다.");
      return;
    }

    if (verifiedNum.trim() === "") {
      alert("인증번호를 입력해주세요.");
      return;
    }
    if (verifiedNum.trim().length !== 6) {
      alert("인증번호 6자리를 입력해주세요.");
      return;
    }

    try {
      const res = await verifiedCode(phone, verifiedNum);
      setVerified(true);
      setVerifyError("");

    } catch (error) {
      setVerifyError("인증번호가 올바르지 않습니다. 다시 입력해주세요.");
    }
  };


  // 회원가입
  const signup = async () => {

    if (password.length < 8) {
      setPasswordError("비밀번호는 8자리 이상 입력해야 합니다.");
      return;
    }
    // 닉네임 특수문자 검사
    if (/[^a-zA-Z0-9가-힣]/.test(nickname)) {
      setNicknameError("닉네임에는 특수문자를 사용할 수 없습니다.");
      return;
    }

    if (loading) return;


    if (
      !username.trim() ||
      !password ||
      !passwordCheck ||
      !name.trim() ||
      !nickname.trim() ||
      !phone.trim() ||
      !userType
    ) {
      alert("모든 항목을 입력해주세요.");
      return;
    }

    if (!/^[a-zA-Z0-9]+$/.test(username)) {
      alert("아이디는 영문과 숫자만 입력 가능합니다.");
      return;
    }

    if (password !== passwordCheck) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }
    if (!verified) {
      alert("휴대폰 인증을 완료해주세요.");
      return;
    }
    if (!nicknamechecked) {
      alert("닉네임 중복검사를 완료해주세요.");
      return;
    }

    const user = {
      username,
      password,
      name,
      nickname,
      phone_num: phone,
      user_type: userType,
    };

    setLoading(true);

    try {
      const res = await register(user);

      alert("회원가입이 완료되었습니다.");

      navigate("/login");
    } catch (error) {
      console.error(error);

      const status = error.response?.status;
      const serverError =
        error.response?.data?.error ||
        error.response?.data?.message;

      if (status === 409 && serverError?.includes("아이디")) {
        setUsernameError(serverError);
        return;
      }

      if (status === 409 && serverError?.includes("전화번호")) {
        setPhoneError(serverError);
        setVerified(false);
        setSent(false);
        setVerifiedNum("");
        setTimeLeft(0);
        return;
      }

      if (status === 409 && serverError?.includes("닉네임")) {
        setNicknameError(serverError);
        setNicknameChecked(false);
        return;
      }

      alert(serverError || "회원가입에 실패했습니다.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-container">
        {/* 로고 */}
        <Link to="/">
          <img
            src={logImage}
            alt="CodeSsak 로고"
            className="signup-logo"
            style={{ cursor: "pointer" }}
          />
        </Link>
        <h2 className="signup-title">회원가입</h2>

        <form
          className="signup-form"
          onSubmit={(e) => {
            e.preventDefault();
            signup();
          }}
        >
          {/* 아이디 */}
          <div className="signup-field">
            <label htmlFor="username">아이디</label>
            <input
              id="username"
              type="text"
              placeholder="아이디를 입력해주세요"
              value={username}
              onChange={(e) => {
                const value = e.target.value;
                setUsername(value);

                if (value && !/^[a-zA-Z0-9]+$/.test(value)) {
                  setUsernameError("아이디는 영문과 숫자만 입력 가능합니다.");
                  return;
                }

                setUsernameError("");
              }}
              autoComplete="username"
              required
            />
            {usernameError && (
              <p className="signup-error">{usernameError}</p>
            )}
          </div>

          {/* 비밀번호 */}
          <div className="signup-field">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              type="password"
              placeholder="비밀번호를 입력해주세요"
              value={password}
              onChange={(e) => {
                const value = e.target.value;
                setPassword(value);

                if (value.length > 0 && value.length < 8) {
                  setPasswordError("비밀번호는 8자리 이상 입력해야 합니다.");
                  return;
                }

                setPasswordError("");
              }}
              autoComplete="new-password"
              required
            />
            {passwordError && (
              <p className="signup-error">{passwordError}</p>
            )}
          </div>

          {/* 비밀번호 확인 */}
          <div className="signup-field">
            <label htmlFor="passwordCheck">비밀번호 확인</label>
            <input
              id="passwordCheck"
              type="password"
              placeholder="비밀번호를 다시 입력해주세요"
              value={passwordCheck}
              onChange={(e) => setPasswordCheck(e.target.value)}
              autoComplete="new-password"
              required
            />

            {passwordCheck !== "" && password !== passwordCheck && (
              <p className="signup-error">비밀번호가 일치하지 않습니다.</p>
            )}
          </div>

          {/* 이름 */}
          <div className="signup-field">
            <label htmlFor="name">이름</label>
            <input
              id="name"
              type="text"
              placeholder="이름을 입력해주세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>


          <div className="signup-field">
            <label htmlFor="nickname">닉네임</label>

            <div className="signup-input-row">
              <input
                id="nickname"
                type="text"
                placeholder="닉네임을 입력해주세요"
                value={nickname}
                disabled={nicknameLoading}
                onChange={(e) => {
                  const value = e.target.value;

                  setNickname(value);
                  setNicknameChecked(false);
                  setDuplicateNickName(false);

                  if (/[^a-zA-Z0-9가-힣]/.test(value)) {
                    setNicknameError("닉네임에는 특수문자를 사용할 수 없습니다.");
                    return;
                  }

                  setNicknameError("");
                }}
                required
              />


              <button
                type="button"
                onClick={nicknameCheck}
                disabled={nicknameLoading}
              >
                {nicknameLoading ? "확인 중..." : "중복 확인"}
              </button>
            </div>
            {nicknameError && (
              <p className="signup-error">{nicknameError}</p>
            )}


            {nicknamechecked && (
              <p
                style={{
                  color: "#35aa39",
                  fontSize: "13px",
                  fontWeight: "8px 0 0",
                }}
              >사용 가능한 닉네임입니다.</p>
            )}

          </div>

          {/* 휴대폰 번호 */}
          <div className="signup-field">
            <label htmlFor="phone">휴대폰 번호</label>

            <div className="signup-input-row">
              <input
                id="phone"
                type="tel"
                placeholder="01012345678"
                value={phone}
                maxLength={11}
                autoComplete="tel"
                disabled={verified}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError(""); // ⭐ 추가
                  setSent(false);
                  setVerified(false);
                  setVerifiedNum("");
                  setTimeLeft(0);
                }}
                required
              />

              {!verified && !sent && (
                <button type="button" onClick={() => sendCode(phone)}>
                  인증번호 발송
                </button>
              )}

              {verified && <span className="signup-verified">✓ 인증 완료</span>}
            </div>
            {phoneError && (
              <p className="signup-error">{phoneError}</p>
            )}
          </div>

          {/* 인증번호 입력 */}
          {sent && !verified && (
            <div className="signup-field">
              <label htmlFor="verifiedNum">인증번호</label>

              <div className="signup-input-row">
                <input
                  id="verifiedNum"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="인증번호 6자리"
                  value={verifiedNum}
                  disabled={timeLeft === 0}
                  onChange={(e) =>
                    setVerifiedNum(e.target.value.replace(/\D/g, ""))
                  }
                />

                {timeLeft > 0 ? (
                  <button
                    type="button"
                    onClick={() => verifyCode(verifiedNum, phone)}
                  >
                    인증번호 확인
                  </button>
                ) : (
                  <button type="button" onClick={() => sendCode(phone)}>
                    재전송
                  </button>
                )}
              </div>

              {verifyError && (
                <p className="signup-error">
                  {verifyError}
                </p>
              )}

              <p className="signup-timer"
                 style={{ color: timeLeft > 0 ? "red" : "" }}>
                남은 시간 {Math.floor(timeLeft / 60)}:
                {String(timeLeft % 60).padStart(2, "0")}
              </p>

              {timeLeft === 0 && (
                <p className="signup-error">
                  인증시간이 만료되었습니다. 인증번호를 다시 발송해주세요.
                </p>
              )}
            </div>
          )}

          {/* 회원 유형 */}
          <div className="signup-field">
            <label htmlFor="userType">회원 유형</label>

            <select
              id="userType"
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
              required
            >
              <option value="" disabled>
                회원 유형을 선택해주세요
              </option>
              <option value="초보자">초보자</option>
              <option value="실무자">현직 개발자</option>
            </select>
          </div>

          {/* 회원가입 버튼 */}
          <button
            type="submit"
            className="signup-submit"
            disabled={loading || nicknameLoading}
          >
            {loading ? "회원가입 처리 중..." : "회원가입"}
          </button>
        </form>

        {/* 하단 링크 */}
        <div className="signup-links">
          <Link to="/login">로그인</Link>

          <span className="signup-divider">|</span>

          <Link to="/findUser">아이디/비밀번호 찾기</Link>
        </div>
      </div >
    </div >
  );
}

export default SignupPage;

import React, { useState, useEffect } from "react";
import {
  SendCode,
  verifiedCode,
  findUsername,
  findPassword,
} from "./api/authAPI";
import { Link, useNavigate, useLocation } from "react-router-dom";
import logImage from "./assets/1st_3team_logo.png";
import "./css/findUser.css";

const findUser = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [find, setFind] = useState(
    location.state?.find === "password" ? "password" : "username",
  );
  const [sent, setSent] = useState(false);
  const [verifiedNum, setVerifiedNum] = useState("");
  // 아이디, 비밀번호 마다의 각각 받는 value 구분(아이디 : 이름, 비밀번호 : 아이디)
  const [value, setValue] = useState("");
  const [idError, setIdError] = useState(false);

  // 인증 여부
  const [verified, setVerified] = useState(false);
  const [phoneNum, setPhoneNum] = useState("");
  const [phoneError, setPhoneError] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const resetVerification = () => {
    setSent(false);
    setVerified(false);
    setVerifiedNum("");
    setPhoneNum("");
    setTimeLeft(0);
    setValue("");
    setIdError(false);
    setPhoneError(false);
  };
  const changeTab = (tab) => {
    setFind(tab);
    resetVerification();
  };
  useEffect(() => {
    if (!sent || verified || timeLeft <= 0) return;

    const timer = setTimeout(() => {
      setTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [sent, verified, timeLeft]);
  // 휴대폰 규격 검사
  function phoneNumberCheck(phone) {
    const regex = /^0\d{8,10}$/;
    return regex.test(phone);
  }
  //인증번호 발송
  const sendCode = async (phoneNum) => {
    //전화번호 여부
    if (phoneNum == "") {
      alert("전화번호를 입력해주세요.");
      return;
    }
    if (!phoneNumberCheck(phoneNum)) {
      setPhoneError(true);
      return;
    }
    setPhoneError(false);
    setSent(false);
    setVerified(false);
    setVerifiedNum("");
    try {
      const res = await SendCode(phoneNum);
      setSent(true);
      setTimeLeft(180);
      console.log(res);
    } catch (error) {
      console.error(error);
      alert("인증번호 발송 실패");
    }
  };
  //인증번호 확인
  const verifyCode = async (verifiedNum, phoneNum) => {
    if (timeLeft <= 0) {
      alert("인증시간이 만료되었습니다.");
      return;
    }
    if (verifiedNum.trim() === "") {
      alert("인증번호 6자리를 입력해주세요.");
      return;
    }
    if (verifiedNum.trim().length !== 6) {
      alert("인증번호 6자리를 입력해주세요.");
      return;
    }
    try {
      const res = await verifiedCode(phoneNum, verifiedNum);
      setVerified(true);
      console.log(res);
    } catch (error) {
      alert("인증번호 확인 실패");
    }
  };
  const save = async (value) => {

    if (!value.trim()) {
      alert(
        find === "username" ? "이름을 입력해주세요." : "아이디를 입력해주세요.",
      );
      return;
    }
    if (find === "password" && !/^[a-zA-Z0-9]+$/.test(value)) {
      setIdError(true);
      return;
    }

    if (!verified) {
      alert("휴대폰 인증을 완료해주세요.");
      return;
    }
    if (find === "username") {
      //axios를 통한 아이디 찾기
      try {
        const res = await findUsername(phoneNum, value);

        navigate("/findUserResult", {
          state: {
            type: "username",
            username: res.data.username,
          },
        });
      } catch (error) {
        alert("아이디 조회 실패");
      }
    }
    if (find !== "username") {
      //axios를 통한 비밀번호 찾기
      try {
        const res = await findPassword(phoneNum, value);
        if (res.data.success === true) {
          navigate("/resetPassword", {
            state: { userId: res.data.userId },
          });
        } else {
          navigate("/findUserResult", {
            state: {
              type: "password",
              username: "",
            },
          });
        }
      } catch (error) {
        alert("비밀번호 조회 중 오류가 발생했습니다.");
      }
    }
  };

  return (
    <div className="find-page">
      <div className="find-container">
        {/* 로고 */}
        <img
          src={logImage}
          alt="CodeSsak 로고"
          className="find-logo"
          onClick={() => {
            navigate("/login");
          }}
        />

        {/* 제목 */}
        <h2 className="find-title">
          {find === "username" ? "아이디 찾기" : "비밀번호 찾기"}
        </h2>

        {/* 아이디 / 비밀번호 찾기 탭 */}
        <div className="find-tabs">
          <button
            type="button"
            className={find === "username" ? "active" : ""}
            onClick={() => changeTab("username")}
          >
            아이디 찾기
          </button>

          <button
            type="button"
            className={find === "password" ? "active" : ""}
            onClick={() => changeTab("password")}
          >
            비밀번호 찾기
          </button>
        </div>

        {/* 이름 또는 아이디 */}
        <div className="find-field">
          <label htmlFor="find-value">
            {find === "username" ? "이름" : "아이디"}
          </label>

          <input
            id="find-value"
            type="text"
            placeholder={
              find === "username"
                ? "이름을 입력해주세요"
                : "아이디를 입력해주세요"
            }
            value={value}
            onChange={(e) => {
              const findPasswordId = e.target.value;

              if (find === "password") {
                const regex = /^[a-zA-Z0-9]*$/;
                setIdError(!regex.test(findPasswordId));
                setValue(findPasswordId);
              } else {
                setIdError(false);
                setValue(findPasswordId);
              }
            }}
          />
          {find === "password" && idError && (
            <p className="find-error">
              아이디 형식이 올바르지 않습니다. (영문, 숫자만 입력 가능)
            </p>
          )}
        </div>

        {/* 휴대폰 번호 */}
        <div className="find-field">
          <label htmlFor="find-phone">휴대폰 번호</label>

          <div className="find-input-row">
            <input
              id="find-phone"
              type="tel"
              placeholder="01012345678"
              value={phoneNum}
              maxLength={11}
              disabled={verified}
              onChange={(e) => {
                const phoneN = e.target.value;
                setPhoneNum(phoneN);
                setPhoneError(false);
                //setPhoneError(input !== "" && !phoneNumberCheck(input));
                setSent(false);
                setVerified(false);
                setVerifiedNum("");
                setTimeLeft(0);
              }}
              onBlur={() => {
                setPhoneError(phoneNum !== "" && !phoneNumberCheck(phoneNum));
              }}
            />

            {!verified && !sent && (
              <button type="button" onClick={() => sendCode(phoneNum)}>
                인증번호 발송
              </button>
            )}

            {verified && <span className="find-verified">✓ 인증 완료</span>}
          </div>
          {phoneError && (
            <p className="find-error">휴대폰 번호 형식이 올바르지 않습니다.</p>
          )}
        </div>

        {/* 인증번호 입력 */}
        {sent && !verified && (
          <div className="find-field">
            <label htmlFor="find-code">인증번호</label>

            <div className="find-input-row">
              <input
                id="find-code"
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
                  onClick={() => verifyCode(verifiedNum, phoneNum)}
                >
                  인증번호 확인
                </button>
              ) : (
                <button type="button" onClick={() => sendCode(phoneNum)}>
                  재전송
                </button>
              )}
            </div>

            <p className="find-timer">
              남은 시간 {Math.floor(timeLeft / 60)}:
              {String(timeLeft % 60).padStart(2, "0")}
            </p>

            {timeLeft === 0 && (
              <p className="find-error">
                인증시간이 만료되었습니다. 다시 발송해주세요.
              </p>
            )}
          </div>
        )}

        {/* 아이디 / 비밀번호 찾기 버튼 */}
        <button
          type="button"
          className="find-submit"
          onClick={() => save(value)}
        >
          {find === "username" ? "아이디 찾기" : "비밀번호 찾기"}
        </button>

        {/* 하단 링크 */}
        <div className="find-links">
          <Link to="/login">로그인</Link>

          <span className="find-divider">|</span>

          <Link to="/signup">회원가입</Link>
        </div>
      </div>
    </div>
  );
};

export default findUser;

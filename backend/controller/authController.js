require("dotenv").config();
const jwt = require("jsonwebtoken");

const User = require("../model/authModel");

const authService = require("../service/authService");

// 1. 인증번호 발송 요청
const sendVerificationCode = async (req, res) => {
  try {
    const { phone_num } = req.body;

    const result = await authService.sendVerificationCode(phone_num);

    res.status(200).json(result);
  } catch (err) {
    console.error(err);

    res.status(err.status || 500).json({
      error: err.status ? err.message : "인증번호 발송에 실패했습니다.",
    });
  }
};

// 2. 인증번호 확인 요청
const verifyCode = async (req, res) => {
  try {
    const { phone_num, code } = req.body;
    console.log(phone_num);
    const result = await authService.verifyCode(phone_num, code);

    res.status(200).json(result);
  } catch (err) {
    console.error(err);

    res.status(err.status || 500).json({
      error: err.status ? err.message : "인증번호 확인에 실패했습니다.",
    });
  }
};

const register = async (req, res) => {
  try {
    const result = await authService.register(req.body);

    res.status(201).json({
      message: "회원가입 성공",
      data: {
        id: result.id,
        name: result.name,
        username: result.username,
        nickname: result.nickname,
        phone_num: result.phone_num,
        user_type: result.user_type,
        created_at: result.created_at,
      },
    });
  } catch (err) {
    console.error("회원가입 오류:", err);

    return res.status(err.status || 500).json({
      error: err.status ? err.message : "서버 내부 오류",
    });
  }
};

const login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await authService.login(username, password);
    res
      .cookie("accessToken", result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
      })
      .cookie("refreshToken", result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
      })
      .json({ 
        message: "로그인 성공",
        user: result.user
      });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

const logout = async (req, res) => {
  console.log("🔥 로그아웃 컨트롤러 실행!");
  const token = req.cookies.refreshToken;
  if (!token) {
    return res.status(401).json({ message: "로그인 상태가 아닙니다." });
  }

  try {
    //로그인에서 만든 쿠키옵션
    console.log("2. try 진입");
    console.log("3. req.cookies:", req.cookies);
    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
    };

    // 토큰에서 id 추출
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const userId = decoded.id;

    await authService.logout(userId);

    return res
      .clearCookie("accessToken", options)
      .clearCookie("refreshToken", options)
      .json({ message: "로그아웃 완료" });
  } catch (e) {
    return res.status(401).json({ message: "로그아웃 에러 메세지" });
  }
};

const nicknameCheck = async (req, res) => {
  const { nickname } = req.body;

  try {
    await authService.nicknameCheck(nickname);

    return res.status(200).json({
      message: "닉네임 사용 가능"
    });
  } catch (e) {
    return res.status(e.status || 500).json({
      message: e.message || "닉네임 중복검사에 실패했습니다."
    });
  }
};

module.exports = {
  login,
  logout,
  sendVerificationCode,
  verifyCode,
  register,
  nicknameCheck
};
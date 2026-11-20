
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000/api"
});

// 인증번호 발송
export function sendSms(phone) {
  return API.post("/auth/send-code", {
    phone_num: phone
  });
}

// 인증번호 확인
export function verifySms(phone, code) {
  return API.post("/auth/verify-code", {
    phone_num: phone,
    code: code
  });
}

// 회원가입
export function signupUser(user) {
  return API.post("/auth/register", user);
}

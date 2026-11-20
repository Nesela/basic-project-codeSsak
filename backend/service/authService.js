
require("dotenv").config();

const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../model/authModel");

const userRepository = require("../repository/user.repository");
const { redisClient } = require("../config/redis");
const { sendSMS } = require("./solapiService");


const CODE_TTL = 180;


const VERIFIED_TTL = 600;


const RESEND_COOLDOWN = 60;



const sendVerificationCode = async (phone_num) => {
    if (!/^010\d{8}$/.test(phone_num)) {
        const error = new Error("올바른 전화번호를 입력해주세요.");
        error.status = 400;
        throw error;
    }

    const codeKey = `verification:${phone_num}`;
    const cooldownKey = `verification:cooldown:${phone_num}`;
    const verifiedKey = `verified:${phone_num}`;

    const cooldown = await redisClient.get(cooldownKey);

    if (cooldown) {
        const error = new Error("잠시 후 다시 요청");
        error.status = 429;
        throw error;
    }

    await redisClient.del(verifiedKey);

    const code = crypto.randomInt(100000, 1000000).toString();

    await redisClient.setEx(codeKey, CODE_TTL, code);

    try {
        await sendSMS(phone_num, code);

        await redisClient.setEx(
            cooldownKey,
            RESEND_COOLDOWN,
            "1"
        );

    } catch (error) {
        await redisClient.del(codeKey);
        throw error;
    }

    return {
        message: "인증번호가 발송되었습니다."
    };
};


// 휴대폰 인증번호 확인
const verifyCode = async (phone_num, code) => {
    const codeKey = `verification:${phone_num}`;
    const verifiedKey = `verified:${phone_num}`;

    const savedCode = await redisClient.get(codeKey);

    if (!savedCode) {
        const error = new Error("인증번호가 만료되었거나 존재하지 않습니다.");
        error.status = 400;
        throw error;
    }

    if (savedCode !== String(code)) {
        const error = new Error("인증번호가 일치하지 않습니다.");
        error.status = 400;
        throw error;
    }

    await redisClient.del(codeKey);

    await redisClient.setEx(
        verifiedKey,
        VERIFIED_TTL,
        "true"
    );

    return {
        message: "인증이 완료되었습니다."
    };
};


// 회원가입
const register = async ({
    username,
    password,
    name,
    phone_num,
    nickname,
    user_type
}) => {
    // 필수 항목 확인
    if (
        !username ||
        !password ||
        !name ||
        !phone_num ||
        !nickname ||
        !user_type
    ) {
        const error = new Error("모든 항목을 입력해 주세요.");
        error.status = 400;
        throw error;
    }

    // 아이디: 영어와 숫자만 허용
    if (!/^[a-zA-Z0-9]+$/.test(username)) {
        const error = new Error("아이디는 영어와 숫자만 사용할 수 있습니다.");
        error.status = 400;
        throw error;
    }

    // 비밀번호: 8자리 이상
    if (typeof password !== "string" || password.length < 8) {
        const error = new Error("비밀번호는 8자리 이상 입력해주세요.");
        error.status = 400;
        throw error;
    }

    // 닉네임: 한글, 영어, 숫자만 허용
    if (!/^[가-힣a-zA-Z0-9]+$/.test(nickname)) {
        const error = new Error("닉네임은 한글, 영어, 숫자만 사용할 수 있습니다.");
        error.status = 400;
        throw error;
    }

    // 휴대폰 인증 확인
    const verifiedKey = `verified:${phone_num}`;
    const isVerified = await redisClient.get(verifiedKey);

    if (isVerified !== "true") {
        const error = new Error("휴대폰 인증을 먼저 진행해주세요.");
        error.status = 400;
        throw error;
    }

    // 아이디 중복 확인
    const existsUsername =
        await userRepository.findByUsername(username);

    if (existsUsername) {
        const error = new Error("이미 존재하는 아이디입니다.");
        error.status = 409;
        throw error;
    }

    // 전화번호 중복 확인
    const existsPhoneNum =
        await userRepository.findByPhoneNum(phone_num);

    if (existsPhoneNum) {
        const error = new Error("이미 존재하는 전화번호입니다.");
        error.status = 409;
        throw error;
    }

    // 닉네임 중복 확인
    const existsNickname =
        await userRepository.findByNickname(nickname);

    if (existsNickname) {
        const error = new Error("이미 존재하는 닉네임입니다.");
        error.status = 409;
        throw error;
    }

    // 비밀번호 암호화
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
        username: username,
        password: hashedPassword,
        name: name,
        phone_num: phone_num,
        nickname: nickname,
        user_type: user_type,
        refresh_token: "",
        created_at: new Date()
    });

    await redisClient.del(verifiedKey);

    return user;
};


// 로그인
const login = async (username, password) => {
    const user = await User.findOne({
        where: { username }
    });

    if (!user) {
        const error = new Error(
            "아이디 또는 비밀번호가 올바르지 않습니다."
        );
        error.status = 401;
        throw error;
    }

    // 회원 탈퇴 여부 확인
    if (user.deleted_at != null) {
        const error = new Error(
            "탈퇴한 회원은 로그인할 수 없습니다."
        );
        error.status = 403;
        throw error;
    }

    const checkPassword = await bcrypt.compare(
        password,
        user.password
    );

    if (!checkPassword) {
        const error = new Error(
            "아이디 또는 비밀번호가 올바르지 않습니다."
        );
        error.status = 401;
        throw error;
    }

    const accessToken = jwt.sign(
        {
            id: user.id,
            username: user.username,
            nickname: user.nickname,
            user_type: user.user_type,
            is_admin: user.is_admin
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        {
            id: user.id,
            username: user.username,
            nickname: user.nickname,
            user_type: user.user_type,
            is_admin: user.is_admin
        },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "14d" }
    );

    user.refresh_token = refreshToken;

    await user.save({
        fields: ["refresh_token"]
    });

    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            username: user.username,
            nickname: user.nickname,
            user_type: user.user_type,
            is_admin: user.is_admin
        }
    };
};


// Access Token 재발급
const refreshAccessToken = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;
    console.log("2번째 확인 refreshToken입니다.");
    console.log(refreshToken);
    
    if (!refreshToken) {
        const error = new Error("리프레시 토큰이 없습니다.");
        error.status = 401;
        throw error;
    }

    let decode;

    try {
        decode = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );
    } catch (err) {
        const error = new Error(
            "리프레시 토큰이 유효하지 않습니다."
        );
        error.status = 401;
        throw error;
    }

    const user = await User.findOne({
        where: { id: decode.id }
    });

    if (!user || user.refresh_token !== refreshToken) {
        const error = new Error(
            "리프레시 토큰이 유효하지 않습니다."
        );
        error.status = 401;
        throw error;
    }


    // 회원 탈퇴 여부 확인
    if (user.deleted_at != null) {
        const error = new Error(
            "탈퇴한 회원은 토큰을 재발급받을 수 없습니다."
        );
        error.status = 401;
        throw error;
    }

    const newAccessToken = jwt.sign(
        {
            id: user.id,
            username: user.username,
            nickname: user.nickname,
            user_type: user.user_type,
            is_admin: user.is_admin
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    );

    res.cookie("accessToken", newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 15 * 60 * 1000
    });

    return newAccessToken;
};


// 로그아웃
const logout = async (userId) => {
    const [affectedRows] = await User.update(
        { refresh_token: null },
        {
            where: { id: userId }
        }
    );

    return affectedRows;
};


// 닉네임 중복 확인
const nicknameCheck = async (nickname) => {
    if (!nickname || !/^[가-힣a-zA-Z0-9]+$/.test(nickname)) {
        const error = new Error(
            "닉네임은 한글, 영어, 숫자만 사용할 수 있습니다."
        );
        error.status = 400;
        throw error;
    }

    const existsNickname =
        await userRepository.findByNickname(nickname);

    if (existsNickname) {
        const error = new Error(
            "이미 존재하는 닉네임입니다."
        );
        error.status = 409;
        throw error;
    }

    return existsNickname;
};


module.exports = {
    login,
    refreshAccessToken,
    logout,
    register,
    sendVerificationCode,
    verifyCode,
    nicknameCheck
};

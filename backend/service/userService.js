require("dotenv").config();

const userRepository = require("../repository/user.repository");
const questionRepository = require("../repository/questions.repository");
const answerRepository = require("../repository/answer.repository");
const User = require("../model/authModel");
const UserLog = require("../model/userLogModel");
const bcrypt = require('bcrypt');

const findUsername = async (phone, name) => {
  if (!phone || !name) {
    const error = new Error("이름과 전화번호를 입력해주세요.");
    error.status = 400;
    throw error;
  }
  const user = await userRepository.findByPhoneAndName(phone, name);
  console.log("사용자 조회 결과:", user ? user.username : null);
  if(!user){
    const error = new Error("사용자가 존재하지 않습니다.");
    error.status = 404;
    throw error;
  }
  return user.username;
};

const findPassword = async (phone, username) =>{
  if(!phone || !username) {
    const error = new Error("아이디와 전화번호를 입력해주세요.");
    error.status = 400;
    throw error;
  }
  const user = await userRepository.findByPhoneUsername(phone, username);
   if(!user){
    const error = new Error("사용자가 존재하지 않습니다.");
    error.status = 404;
    throw error;
  }
  return user.id;
}

const resetPassword = async (id, password) =>{
  const user = await userRepository.findById(id);
  if(!user){
    const error = new Error("사용자가 존재하지 않습니다.");
    error.status = 404;
    throw error;
  }
  const oldvalue = user.password;
  const hashPassword = await bcrypt.hash(password, 10);
  user.password = hashPassword;

  await user.save();
  //user_log에 추가
  await UserLog.create({
        old_value : oldvalue,
        new_value: hashPassword,
        user_id : id
  });

  return {message : "비밀번호가 변경되었습니다."};
}


const getMyInfo = async (userId) => {
    // DB에서 회원 조회
    const user = await userRepository.findById(userId);


    if (!user) {
        const error = new Error("사용자가 존재하지 않습니다.");
        error.status = 404;
        throw error;
    }


    return {
        id: user.id,
        username: user.username,
        name: user.name,
        nickname: user.nickname,
        phone_num: user.phone_num,
        user_type: user.user_type,
        created_at: user.created_at,
        is_admin : user.is_admin
    };
};




const getMyQuestions = async (userId, page = 1, size = 5) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        const error = new Error("사용자가 존재하지 않습니다.");
        error.status = 404;
        throw error;
    }

    const { count, rows } = await questionRepository.findByUserId(userId, page, size);

    return {
        data: rows,
        pagination: {
            page,
            size,
            totalCount: count,
            totalPage: Math.ceil(count / size)
        }
    };
};



const getMyAnswers = async (userId, page = 1, size = 5) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        const error = new Error("사용자가 존재하지 않습니다.");
        error.status = 404;
        throw error;
    }

    const { count, rows } = await answerRepository.findByUserId(userId, page, size);

    return {
        data: rows,
        pagination: {
            page,
            size,
            totalCount: count,
            totalPage: Math.ceil(count / size)
        }
    };
};


const changePassword = async (userId, password, newPassword) => {
    if (
        typeof password !== "string" ||
        typeof newPassword !== "string" ||
        !password ||
        !newPassword
    ) {
        const error = new Error("현재 비밀번호와 새 비밀번호를 입력해주세요.");
        error.status = 400;
        throw error;
    }


    const user = await userRepository.findById(userId);

    if (!user) {
        const error = new Error("사용자가 존재하지 않습니다.");
        error.status = 404;
        throw error;
    }


    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        const error = new Error("현재 비밀번호가 일치하지 않습니다.");
        error.status = 400;
        throw error;
    }


    const isSame = await bcrypt.compare(newPassword, user.password);

    if (isSame) {
        const error = new Error("기존 비밀번호와 다른 비밀번호를 입력해주세요.");
        error.status = 400;
        throw error;
    }


    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await user.update({
        password: hashedPassword
    });

    return { message: "비밀번호가 변경되었습니다." };
};



const deleteUser = async (userId) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        const error = new Error("사용자가 존재하지 않습니다.");
        error.status = 404;
        throw error;
    }

    if (user.deleted_at !== null) {
        const error = new Error("이미 탈퇴한 회원입니다.");
        error.status = 409;
        throw error;
    }

    const User = require("../model/authModel");

    let nickname = `탈퇴회원${user.id}`;
    let count = 1;

    while (await User.findOne({ where: { nickname } })) {
        nickname = `탈퇴회원${user.id}_${count}`;
        count++;
    }

    await user.update({
        nickname,
        deleted_at: new Date(),
        refresh_token: null
    });

    return {
        message: "회원 탈퇴가 완료되었습니다."
    };
};





module.exports = {
    findUsername,
    findPassword,
    resetPassword,
    getMyInfo,
    getMyQuestions,
    getMyAnswers,
    changePassword,
    deleteUser
};

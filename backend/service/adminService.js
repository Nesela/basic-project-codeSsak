require("dotenv").config();

//const User = require("../model/authModel");
const userRepository = require("../repository/user.repository");
const adminInquiryRepository = require("../repository/adminInquiry.repository.js");


const allUser = async(id, page, size) => {
    const pageNum = Number(page);
    const sizeNum = Number(size);
        const user = await userRepository.findById(id);
        console.log(user);
        if(user.is_admin === false){
            const error = new Error("관리자가 아닙니다.");
            error.status = 401;
            throw error;
        }
        const result = await userRepository.findAll(pageNum, sizeNum);
        console.log(result);

        return result;

}

const adminAsk = async(id, page, size) => {
    const pageNum = Number(page);
    const sizeNum = Number(size);
    const user = await userRepository.findById(id);
    if(user.is_admin === false){
        const error = new Error("관리자가 아닙니다.");
        error.status = 401;
        throw error;
    }
    const result = await adminInquiryRepository.findAll(pageNum, sizeNum);
    console.log(result);

    return result;
}

const askDetail = async(id, user_id) =>{
    const user = await userRepository.findById(user_id);
    console.log('aaa');
    console.log(id)
    if(user.is_admin === false){
        const error = new Error("관리자가 아닙니다.");
        error.status = 401;
        throw error;
    }

    const result = await adminInquiryRepository.findById(id);
    if(!result){
        const error = new Error("게시물이 존재하지 않습니다.");
        error.status = 404;
        throw error;
    }

    return result;
}

const saveInquiryReply = async (adminId, inquiryId, reply) => {

    const user = await userRepository.findById(adminId);

    if (!user || user.is_admin !== true) {
        const error = new Error("관리자 권한이 없습니다.");
        error.status = 403;
        throw error;
    }


    if (typeof reply !== "string" || !reply.trim()) {
        const error = new Error("답변 내용을 입력해 주세요.");
        error.status = 400;
        throw error;
    }


    const id = Number(inquiryId);

    if (!Number.isSafeInteger(id) || id < 1) {
        const error = new Error("올바르지 않은 문의 번호입니다.");
        error.status = 400;
        throw error;
    }


    const inquiry = await adminInquiryRepository.findById(id);

    if (!inquiry) {
        const error = new Error("문의를 찾을 수 없습니다.");
        error.status = 404;
        throw error;
    }

    if (inquiry.status === "ANSWERED") {
        const error = new Error("이미 답변이 등록된 문의입니다.");
        error.status = 409;
        throw error;
    }


    return await adminInquiryRepository.saveReply(
        id,
        adminId,
        reply.trim()
    );
};

module.exports = { allUser, adminAsk, askDetail, saveInquiryReply };
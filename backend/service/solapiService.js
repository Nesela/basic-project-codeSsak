require("dotenv").config();

const { SolapiMessageService } = require("solapi");

const messageService = new SolapiMessageService(
    process.env.SOLAPI_API_KEY,
    process.env.SOLAPI_API_SECRET
);

// 문자 발송 함수
const sendSMS = async (to, code) => {
    await messageService.send({
        to: to,
        from: process.env.SOLAPI_SENDER_NUMBER,
        text: `[Q&A 게시판] 인증번호는 ${code}입니다.`
    });

    
};

module.exports = { sendSMS };
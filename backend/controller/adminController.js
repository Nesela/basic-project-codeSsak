require('dotenv').config();
const { messageResponseItemSchema } = require('solapi');
const adminService = require('../service/adminService');

const allUser = async (req, res) => {
    try{
        const page = req.query.page;
        const size = req.query.size;
        const id = req.user.id;
        const result = await adminService.allUser(id, page, size);
        console.log(result);
        return res.status(201).json({
            data : result.data,
            pagination: result.pagination
        })
    }catch (e){
        console.error("실제 오류:", e);
        return res.status(e.status || 500).json({
            message: e.status
                ? e.message
                : "모든 유저정보 조회에 실패했습니다."
        });
    }
}

const adminAsk = async (req, res) => {
    try{
        const page = req.query.page;
        const size = req.query.size;
        const id = req.user.id;
        const result = await adminService.adminAsk(id, page, size);
        console.log(result);
        return res.status(201).json({
            data : result.data,
            pagination: result.pagination
        })
    }catch(e){
        res.status(500).json({
            message : "모든 문의 조회를 실패하였습니다."
        })
    }

}

const askDetail = async(req, res)=> {
    try{
        const id = req.query.id;
        const user_id = req.user.id;
        const result = await adminService.askDetail(id, user_id);

        return res.status(200).json({
            data : result,
        })
    }catch(e){
        console.log(e);
        res.status(500).json({
            message : "문의 상세조회에 실패하였습니다."
        })
    }
}

const saveInquiryReply = async (req, res) => {
    try {
        const adminId = req.user.id;
        const inquiryId = req.params.id;
        const { reply } = req.body;

        const inquiry = await adminService.saveInquiryReply(
            adminId,
            inquiryId,
            reply
        );

        return res.status(200).json({
            message: "관리자 답변이 등록되었습니다.",
            data: inquiry
        });
    } catch (error) {
        console.error("관리자 답변 등록 오류:", error);

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "관리자 답변 등록 중 오류가 발생했습니다."
        });
    }
};


module.exports = {
    allUser,
    adminAsk,
    askDetail,
    saveInquiryReply
};
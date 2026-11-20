const inquiryService = require("../service/inquiryService");

const createInquiry = async (req, res)=> {
    try{
        const userId = req.user.id;
        const { title, content} = req.body;

        const inquiry = await inquiryService.createInquiry(
            userId,
            title,
            content
        );

        return res.status(201).json({
            message : " 문의가 등록되었습니다.",
            data : inquiry
        });
    }catch (error){
        console.error("문의 등록 오류:", error);

        return res.status(error.status || 500).json({
            message : error.status
            ? error.message
            : " 문의 등록 중에 오류가 발생했습니다"
        });
    }
};

const getMyInquiries = async (req, res) => {
    try {
        const userId = req.user.id;

        const inquiries = await inquiryService.getMyInquiries(userId);

        return res.status(200).json({
            message: "내 문의 목록 조회 성공",
            data: inquiries
        });
    } catch (error) {
        console.error("내 문의 목록 조회 오류:", error);

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "내 문의 목록 조회 중 오류가 발생했습니다."
        });
    }
};


const getMyInquiryDetail = async (req, res) => {
    try {
        const userId = req.user.id;
        const inquiryId = req.params.id;

        const inquiry = await inquiryService.getMyInquiryDetail(
            userId,
            inquiryId
        );

        return res.status(200).json({
            message: "내 문의 상세 조회 성공",
            data: inquiry
        });
    } catch (error) {
        console.error("내 문의 상세 조회 오류:", error);

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "문의 상세 조회 중 오류가 발생했습니다."
        });
    }
};

module.exports = {
    createInquiry,
    getMyInquiries,
    getMyInquiryDetail
};

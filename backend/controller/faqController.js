const faqService = require("../service/faqReadService");

const faqController = async(req, res) =>{
    try{
    const result = await faqService.faqService

    return res.status(200).json(result);
    } catch (e) {
        return res.status(500).json({ message: "서버 오류 발생" })
    }
}


// FAQ 전체 조회
const getFaqList = async (req, res) => {
    try {
        const result = await faqService.getFaqList();

        return res.status(200).json({
            message: "FAQ 전체 조회 성공",
            data: result
        });
    } catch (e) {
        console.error("FAQ 전체 조회 오류:", e);

        return res.status(500).json({
            message: "서버 오류 발생"
        });
    }
};

// FAQ 상세 조회
const getFaqDetail = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await faqService.getFaqDetail(id);

        if (!result) {
            return res.status(404).json({
                message: "해당 FAQ를 찾을 수 없습니다."
            });
        }

        return res.status(200).json({
            message: "FAQ 상세 조회 성공",
            data: result
        });
    } catch (e) {
        console.error("FAQ 상세 조회 오류:", e);

        return res.status(500).json({
            message: "서버 오류 발생"
        });
    }
};

module.exports = {
    getFaqList,
    getFaqDetail
};
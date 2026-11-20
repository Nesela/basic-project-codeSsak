const answerLikeService = require("../service/answerLikeService")

const userLike = async (req, res) => {
    try {
        const userId = req.user.id;
        const { questionId, answerId } = req.params;
        const result = await answerLikeService.usingLike(userId, answerId, questionId);

        return res.status(200).json(result);
    } catch (e) {
        return res.status(500).json({ message: "서버 오류 발생" })
    }

}

const getMyLikedAnswers = async (req, res) => {
    try {
        const userId = req.user.id;

        const page = Number(req.query.page ?? 1);
        const size = Number(req.query.size ?? 5);

        if (!Number.isSafeInteger(page) || page < 1 ||
            !Number.isSafeInteger(size) || size < 1 || size > 100) {
            return res.status(400).json({
                message: "page는 1 이상의 정수, size는 1~100 사이의 정수"
            });
        }

        const result = await answerLikeService.getMyLikedAnswers(userId, page, size);

        return res.status(200).json({
            message: "좋아요 누른 답변 조회 성공",
            data: result.data,
            pagination: result.pagination
        });
    } catch (error) {
        console.error("좋아요 답변 조회 오류:", error);

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "좋아요 누른 답변 조회에 실패했습니다."
        });
    }
};


module.exports = { userLike, getMyLikedAnswers };
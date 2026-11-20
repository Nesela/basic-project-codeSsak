require('dotenv').config();
const answersService = require('../service/answersService');

const createAnswer = async (req, res) => {
    try {
        const { questionId } = req.params;
        const { content } = req.body;

        const user_id = req.user.id;

        const result = await answersService.createAnswer(questionId, content, user_id);

        return res.status(201).json({ message: "답변을 생성했습니다.", result });

    } catch (error) {
        return res.status(500).json({ message: "답변 생성을 실패했습니다." });
    }

};

// 답변 채택
const acceptAnswer = async (req, res) => {
    try {
        const { questionId, answerId } = req.params;
        const userId = req.user.id;

        const result = await answersService.acceptAnswer(
            questionId,
            answerId,
            userId
        );

        return res.status(200).json({
            message: "답변이 채택되었습니다.",
            result
        });

    } catch (error) {
        console.log(error);
        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "답변 채택에 실패했습니다."
        });
    }
};

const updateAnswer = async (req, res) => {
    try {
        const { questionId, answerId } = req.params
        const { content } = req.body;
        const userId = req.user.id;

        const result = await answersService.updateAnswer(
            questionId,
            answerId,
            content,
            userId
        );

        return res.status(200).json({ message: " 답변을 수정했습니다.", result });
    } catch (e) {
        return res.status(400).json({ message: e.message });
    }
};

const deleteAnswer = async (req, res) => {
    try {
        const { questionId, answerId } = req.params
        const userId = req.user.id


        const result = await answersService.deleteAnswer(
            questionId,
            answerId,
            userId
        )

        return res.status(200).json({ message: " 답변을 삭제했습니다.", result });
    } catch (e) {
        return res.status(400).json({ message: e.message });
    }

};


module.exports = {
    createAnswer,
    acceptAnswer,
    updateAnswer,
    deleteAnswer
};

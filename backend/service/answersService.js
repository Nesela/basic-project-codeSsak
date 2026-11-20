require("dotenv").config();

const Answer = require("../model/answersModel");

const Question = require("../model/questionsModel");
const sequelize = require("../config/db");
const { extractKeywords, extractFAQContents } = require("./geminiService");
const Keyword = require("../model/keywordModel");

const answerRepository = require("../repository/answer.repository");
const questionRepository = require("../repository/questions.repository");
const keyword = require("../model/keywordModel");
const { faqService } = require("./faqService");

const createAnswer = async (questionId, content, user_id) => {
    try {
        const post = await questionRepository.findById(questionId);
        if (!post) {
            const error = new Error("해당 게시물을 찾을 수 없습니다.");
            error.status = 404;
            throw error;
        }

        if (!content) {
            const error = new Error("내용이 없습니다.");
            error.status = 400;
            throw error;
        }

        const answers = await Answer.create({
            user_id: user_id,
            question_id: questionId,
            content: content
        });

        return answers;

    } catch (error) {
        res.status(500).json({ message: '서버 오류' });
    }

}

// 답변 채택
const acceptAnswer = async (questionId, answerId, userId) => {
    const questionNum = Number(questionId);
    const answerNum = Number(answerId);

    if (
        !Number.isSafeInteger(questionNum) || questionNum <= 0 ||
        !Number.isSafeInteger(answerNum) || answerNum <= 0
    ) {
        const error = new Error("잘못된 질문 또는 답변 번호입니다.");
        error.status = 400;
        throw error;
    }

    return await sequelize.transaction(async (transaction) => {


        const question = await Question.findByPk(questionNum, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!question) {
            const error = new Error("질문을 찾을 수 없습니다.");
            error.status = 404;
            throw error;
        }


        if (Number(question.user_id) !== Number(userId)) {
            const error = new Error("질문 작성자만 답변을 채택할 수 있습니다.");
            error.status = 403;
            throw error;
        }


        if (Number(question.is_solved) === 1) {
            const error = new Error("이미 답변이 채택된 질문입니다.");
            error.status = 409;
            throw error;
        }


        const answer = await Answer.findOne({
            where: {
                id: answerNum,
                question_id: questionNum
            },
            transaction
        });

        if (!answer) {
            const error = new Error("해당 질문의 답변을 찾을 수 없습니다.");
            error.status = 404;
            throw error;
        }



        const answerGetContent = await answer.update(
            { is_accepted: 1 },
            { transaction }
        );

    
        const answersContents = answerGetContent.content;
        const aiKeyword = await extractKeywords(answersContents);
        console.log(aiKeyword);

        const res = await Keyword.create({
            keyword_ai: aiKeyword,
            // faq_id: faq.id,
            answers_id: answer.id
        }, { transaction })

        await question.update(
            { is_solved: 1 },
            { transaction }
        );


        const id = res.id
        await faqService(aiKeyword, answersContents, id, transaction);





        return {
            questionId: question.id,
            answerId: answer.id,
            is_accepted: answer.is_accepted,
            is_solved: question.is_solved
        };
    });
};

const updateAnswer = async (questionId, answerId, content, userId) => {
    try {
        const answer = await Answer.findByPk(answerId);

        if (answer.is_accepted === 1 || answer.is_accepted === true) {
            throw new Error("채택된 답변은 수정할 수 없습니다.")
        }

        const [answerUsers] = await Answer.update(
            { content: content },
            {
                where:
                {
                    id: answerId,
                    question_id: questionId,
                    user_id: userId
                }
            }
        );

        if (answerUsers === 0) {
            throw new Error(" 수정 권한이 없거나 존재하지 않는 답변입니다 ");
        }

        return answerUsers;
    } catch (e) {
        throw e;
    }
};

const deleteAnswer = async (questionId, answerId, userId) => {

    try {
        const answer = await Answer.findByPk(answerId);

        if (answer.is_accepted === 1 || answer.is_accepted === true) {
            throw new Error("채택된 답변은 삭제할 수 없습니다.")
        }

        const answerDelete = await Answer.destroy(
            {
                where:
                {
                    id: answerId,
                    question_id: questionId,
                    user_id: userId
                }
            }
        );

        if (answerDelete === 0) {
            throw new Error(" 삭제 권한이 없거나 존재하지 않는 답변입니다 ")
        }

        return answerDelete;
    } catch (e) {
        throw e;
    }

};



module.exports = {
    createAnswer,
    acceptAnswer,
    updateAnswer,
    deleteAnswer
};


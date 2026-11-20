require("dotenv").config();

const {Op, literal} = require("sequelize");
const { countSchema, messageResponseItemSchema } = require("solapi");
const questionsDb = require("../model/questionsModel");
const categoryDb = require("../model/categoryModel");
const questionCategoryDb =require("../model/questionCategoryModel");
const questionRepository = require("../repository/questions.repository");
const answerRepository = require("../repository/answer.repository");
const User = require("../model/authModel");
const userRepository = require("../repository/user.repository");
const { addLikeInfo } = require("./answerLikeService");
const postQuestion = async (questionData) => {
    try {
        const category = await categoryDb.findOne({
            where: { 
                name: questionData.selectedSub
            }
        })

        if (!category) {
            const error = new Error("존재하지 않는 카테고리");
            error.status = 400;
            throw error;
        }

        const newQuestion = await questionsDb.create({
            user_id: questionData.user_id,
            title: questionData.title,
            content: questionData.content
        });

        await questionCategoryDb.create({
            question_id: newQuestion.id,
            category_id: category.id
        })

        return newQuestion;
    } catch(e) {
        console.error("질문 DB 저장 오류:", e);
        throw e;
    }
}

const questionList = async (page, size) => {
    const offset = (page - 1) * size;

    const result = await questionsDb.findAndCountAll({
        attributes: {
            include: [
                [
                    literal(`(
                        SELECT COUNT(*)
                        FROM answers AS answer
                        WHERE answer.question_id = Question.id
                    )`),
                    "answer_count"
                ]
            ]
        },
        include: [
            {
                model: User,
                as: "author",
                attributes: ["nickname"]
            }
        ],
        limit: size,
        offset: offset,
        order: [["id", "DESC"]]
    });

    return {
        data: result.rows,
        pagination: {
            page: page,
            size: size,
            totalCount: result.count,
            totalPage: Math.ceil(result.count / size)
        }
    };
};


const searchQuestionList = async (page, size, keyword) => {
    const offset = (page - 1) * size;

    const result = await questionsDb.findAndCountAll({
        attributes: {
            include: [
                [
                    literal(`(
                        SELECT COUNT(*)
                        FROM answers AS answer
                        WHERE answer.question_id = Question.id
                    )`),
                    "answer_count"
                ]
            ]
        },
        where: {
            [Op.or]: [
                {
                    title: {
                        [Op.like]: `%${keyword}%`
                    }
                },
                {
                    content: {
                        [Op.like]: `%${keyword}%`
                    }
                }
            ]
        },
        include: [
            {
                model: User,
                as: "author",
                attributes: ["nickname"]
            }
        ],
        limit: size,
        offset: offset,
        order: [["id", "DESC"]]
    });

    return {
        data: result.rows,
        pagination: {
            page: page,
            size: size,
            totalCount: result.count,
            totalPage: Math.ceil(result.count / size)
        }
    };
};

const checkMyAnswer = (answers, userId) => {
    return answers.map((answer) => ({
        ...answer.toJSON(),
        isMyAnswer: Number(userId) === Number(answer.user_id)
    }));
};

const questionDetail = async (questionId, user_id) => {
    const question = await questionRepository.findById(questionId);

    if (!question) {
        const error = new Error("질문이 없습니다.");
        error.status = 404;
        throw error;
    }

    const updatedQuestion = await questionRepository.findById(questionId);

    const answers = await answerRepository.findAll(questionId);


    const answersCheck = checkMyAnswer(answers, user_id);

    
    const answersWithAuthor = answersCheck.map((answer) => ({
        ...answer,
        isQuestionAuthor:
        Number(updatedQuestion.user_id) === Number(answer.user_id)
    }));
    
    const answersWithLike = await addLikeInfo(answersWithAuthor, user_id);
    return {
        question: updatedQuestion,
        answers: answersWithLike
    };
};



const increaseViewCount = async (questionId) => {
    const question = await questionRepository.findById(questionId);

    if (!question) {
        const error = new Error("질문이 없습니다.");
        error.status = 404;
        throw error;
    }

    await question.increment("view_count", { by: 1 });

    return question;
};

const questionModi = async (questionId, title, content, user_id) => {
    try{
        const answer = await answerRepository.findAccpeted(questionId);
        const question = await questionRepository.findById(questionId);

        if(!question){
            const error = new Error("질문이 없습니다.");
            error.status = 404;
            throw error;
        }

        if(question.user_id !== user_id){
            const error = new Error("작성자가 아닙니다.");
            error.status = 403;
            throw error;
        }
        if(question.is_solved == true || answer?.is_accepted == true){
            const error = new Error("채택된 답변은 삭제가 불가능합니다.");
            error.status = 404;
            throw error;
        }
        question.title = title;
        question.content = content;

        await question.save();

        return question;

    } catch (e) {
        throw e;
    }

}

const questionDelete = async(questionId, user_id) => {
    try{
        const question = await questionRepository.findById(questionId);
        const user = await userRepository.findById(user_id);
        const answer = await answerRepository.findAccpeted(questionId);
        if(!question){
            const error = new Error("질문이 없습니다.");
            error.status = 404;
            throw error;
        }
        if(question.user_id !== user_id){
            //관리자 삭제도 추가
            if(user.is_admin == true){
                await question.destroy();
                return {message : "질문 삭제 완료"};
            }
            const error = new Error("작성자가 아닙니다.");
            error.status = 403;
            throw error;
        }
        
        if(question.is_solved == true || answer?.is_accepted == true){
            const error = new Error("채택된 답변은 삭제가 불가능합니다.");
            error.status = 404;
            throw error;
        }

        await question.destroy();

        return { message: "질문 삭제 완료" };

    }catch(e){
        throw e;
    }
}

module.exports = {
    postQuestion,
    questionList,
    questionDetail,
    questionModi,
    questionDelete,
    increaseViewCount,
    searchQuestionList

}

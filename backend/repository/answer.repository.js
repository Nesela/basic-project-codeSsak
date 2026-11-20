
const Answer = require("../model/answersModel");
const User = require("../model/authModel");


const findAll = async (questionId) => {
    return await Answer.findAll({
        where: {
            question_id: questionId
        },
        include: [
            {
                model: User,
                as: "author",
                attributes: ["nickname"]
            }
        ]
    });
};


const findAccpeted = async (questionId) => {
    return await Answer.findAll({
        where: {
            question_id: questionId,
            is_accepted : true
        }
    })
}


const findByUserId = async (userId, page = 1, size = 5) => {
    const offset = (page - 1) * size;

    return await Answer.findAndCountAll({
        where: {
            user_id: userId
        },
        order: [["created_at", "DESC"], ["id", "DESC"]],
        limit: size,
        offset
    });
};

module.exports = {
    findAll,
    findByUserId,
    findAccpeted
};
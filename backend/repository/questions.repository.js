
const Question = require("../model/questionsModel");
const User = require("../model/authModel");


const findById = async (questionId) => {
    return await Question.findOne({
        where: {
            id: questionId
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


const findByUserId = async (userId, page = 1, size = 5) => {
    const offset = (page - 1) * size;

    return await Question.findAndCountAll({
        where: {
            user_id: userId
        },
        order: [["created_at", "DESC"], ["id", "DESC"]],
        limit: size,
        offset
    });
};


module.exports = {
    findById,
    findByUserId
};

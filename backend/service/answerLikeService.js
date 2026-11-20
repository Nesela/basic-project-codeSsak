
require("dotenv").config();

const {fn , col} = require("sequelize");
const AnswerLike = require("../model/anserLikeModel");
const Answer = require("../model/answersModel");


const usingLike = async (userId, answerId) => {
    const checkLike = await AnswerLike.findOne({
        where: {
            user_id: userId,
            answers_id: answerId
        }
    });

    let isLike = false;

    if (checkLike) {
        await checkLike.destroy();
        isLike = false;
    } else {
        await AnswerLike.create({
            user_id: userId,
            answers_id: answerId
        });
        isLike = true;
    }

    const likeCount = await AnswerLike.count({
        where: {
            answers_id: answerId
        }
    });

    return {
        like: isLike,
        likeCount: likeCount,
        message: isLike ? "좋아요 완료" : "좋아요 취소"
    };
};

// 내가 좋아요 누른 답변 조회 및 페이징
const getMyLikedAnswers = async (userId, page = 1, size = 5) => {
    const offset = (page - 1) * size;

    const { count, rows } = await AnswerLike.findAndCountAll({
        where: {
            user_id: userId
        },
        order: [["id", "DESC"]],
        limit: size,
        offset
    });

    const answerIds = rows.map((like) => like.answers_id);

const answers = await Answer.findAll({
    where: {
        id: answerIds
    },
    include: [
        {
            association: "author",
            attributes: ["nickname"]
        }
    ]
});

    const answerMap = new Map(
        answers.map((answer) => [answer.id, answer])
    );


const data = rows
    .map((like) => answerMap.get(like.answers_id))
    .filter(Boolean)
    .map((answer) => ({
        ...answer.toJSON(),
        user: answer.author?.nickname ?? "-"
    }));

    return {
        data,
        pagination: {
            page,
            size,
            totalCount: count,
            totalPage: Math.ceil(count / size)
        }
    };
};

const addLikeInfo = async (answers, userId) => {
    if (!answers.length) {
        return answers;
    }

    const answerIds = answers.map((a) => a.id);

    const counts = await AnswerLike.findAll({
        attributes: ["answers_id", [fn("COUNT", col("id")), "count"]],
        where: { answers_id: answerIds },
        group: ["answers_id"],
        raw: true
    });

    const countMap = new Map(
        counts.map((c) => [Number(c.answers_id), Number(c.count)])
    );

    let likeSet = new Set();
    if (userId) {
        const myLikes = await AnswerLike.findAll({
            attributes: ["answers_id"],
            where: {
                user_id: userId,
                answers_id: answerIds
            },
            raw: true
        });
        likeSet = new Set(myLikes.map((l) => Number(l.answers_id)));
    }

    return answers.map((a) => {
        const answerData = a.toJSON ? a.toJSON() : a;
        return {
            ...answerData,
            likeCount: countMap.get(Number(answerData.id)) || 0,
            isLiked: likeSet.has(Number(answerData.id))
        };
    });
};

module.exports = {
    usingLike,
    getMyLikedAnswers,
    addLikeInfo
};

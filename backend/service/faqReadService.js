
const faqModel = require("../model/faqModel");

// FAQ 전체 조회
const getFaqList = async () => {
    const result = await faqModel.findAll({
        attributes: ["id", "title", "content", "created_at"],
        order: [["created_at", "DESC"]]
    });

    return result;
};

// FAQ 상세 조회
const getFaqDetail = async (id) => {
    const result = await faqModel.findOne({
        where: { id },
        attributes: ["id", "title", "content", "created_at"]
    });

    return result;
};

module.exports = {
    getFaqList,
    getFaqDetail
};

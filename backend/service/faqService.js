require("dotenv").config();
const answersModel = require("../model/answersModel");
const keyword = require("../model/keywordModel");
const { fn, col, Op, where } = require("sequelize");
const { extractFAQContents } = require("./geminiService");
const faqModel = require("../model/faqModel");

const faqService = async (aiKeyword, answersContents, id, transaction) => {

    if (aiKeyword.length < 3 || aiKeyword.length === 0) {
        return null
    };

    const existFaq = await keyword.findOne({
        where: {
            faq_id: { [Op.ne]: null },
            [Op.and]: [
                where(fn("JSON_CONTAINS", col("keyword_ai"), JSON.stringify(aiKeyword)), 1)
            ],
        },
        attributes: ["faq_id"]
    })

    const { count, rows } = await keyword.findAndCountAll({
        where: {
            faq_id: null,
            [Op.and]: [
                where(fn("JSON_CONTAINS", col("keyword_ai"), JSON.stringify(aiKeyword)), 1)
            ]
        },

    })

    // console.log(count);
    // console.log("나는바보다");

    // console.log(rows[0]);
    // console.log("나는 천재다");

    // console.log(rows[0]["dataValues"]);
    if (existFaq) {
        await keyword.update(
            { faq_id: existFaq.faq_id },
            { where: { id: id }, 
        transaction}
        )
    }



    if (count == 3) {
        console.log("3개 ? 4개 확인 완료 !")
        const answerIds = rows.map((r) => r["dataValues"]["answers_id"]);
        const answersContents = await answersModel.findAll({
            where: {
                id: {
                    [Op.in]: answerIds // 조회하고 싶은 id 배열
                }

            },
            attributes: ["content"]
        });

        const idList = rows.map((r) => r.id);
        const updateIdList = [...idList, id]
        const contentsList = answersContents.map((r) => r.content);
        const aiContentsList = [...contentsList, answersContents]
        const res = await extractFAQContents(aiContentsList);

        const faq = await faqModel.create({
            title: res.question,
            content: res.answer
        }, {transaction})


        await keyword.update(
            { faq_id: faq.id },
            {
                where: { id: {[Op.in]:updateIdList} },
                transaction
            }
        )
    }
}

// 다른방법 V2 ppt에 쓰세용 ?
// const asdf = rows.map(r => r.answers_id);
// console.log("테스트 1입니다: ", asdf)
// const qwer = await answersModel.findAll({
//     where: { id: asdf },
//     attributes: ["id", "content", "question_id"],
// });
// console.log("테스트 2입니다: ", qwer)


// const getFaqid = await 
// 동일한 키워드가 4개가 생성되었을때 faq데이터 생성
// 가져온 키워드에 속해있는 answer_id로 answerdb를 통해 내용을 가져와야한다
// if (getAllKeyword.count == 3) {
//     if (getAllKeyword.rows)
// }

// 크레이트로 faq 테이블저장

// 업데이트로 keyword에 faq id 값을 넣어주기

// const 

module.exports = {
    faqService
}
const Category = require("../model/categoryModel");
const QuestionCategory = require("../model/questionCategoryModel");
const Question = require("../model/questionsModel");


//findAll 은 모든 카테고리를 조회하는 함수
const findAll = async () => {
    return await Category.findAll({
        attributes: ["id", "name", "tech_id"],
        order: [["id", "ASC"]]
    });
};

const findBycategoryId = async (categoryId, page = 1, size = 5) => {
    const offset = (page - 1) * size;
    // join을 2번 이상 include 이중으로 돌릴때 
    // limit 적용 과정에서 subQuery가 true로 생성 되는 경우 존재
    // 서브쿼리로 인해 join, pagination 결과에 문제 발생 가능
    // 따라서 subQuery: false 설정
    return await Question.findAndCountAll({
        subQuery: false,
        distinct: true,
        include: [
            {
                model: QuestionCategory,
                required: true,
                include: [
                    {
                        model: Category,
                        required: true,
                        where: {
                            name: categoryId
                        }
                    }
                ]
            }
        ],
        limit: size,
        offset: offset
    });

}
/**
 * 
SELECT q.* FROM categories c
JOIN question_categories qc
ON c.id = qc.category_id
JOIN question q
ON qc.question_id = q.id;
 */


module.exports = {
    findAll,
    findBycategoryId
};
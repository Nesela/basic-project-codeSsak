const categoryRepository = require("../repository/category.repository");

const getCategories = async () => {
    const categories = await categoryRepository.findAll();

    const result = {};

    // 상위 카테고리 생성
    categories.forEach((category) => {
        if (category.tech_id === null) {
            result[category.name] = [];
        }
    });

    // 하위 카테고리 연결
    categories.forEach((category) => {
        if (category.tech_id !== null) {
            if (Object.hasOwn(result, category.tech_id)) {
                result[category.tech_id].push(category.name);
            }
        }
    });

    return result;
};

module.exports = { getCategories };
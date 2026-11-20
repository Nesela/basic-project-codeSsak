const categoryService = require("../service/categoryService");
const filteredCategoryService = require("../service/filteredCategoryService");

const getCategories = async (req, res, next) => {
    try {
        const categories = await categoryService.getCategories();

        res.status(200).json(categories);
    } catch (error) {
        next(error);
    }
};

const getFilteredCategory = async (req, res, next) => {
    try {
        // HTML/CSS와 같은 /가 존재하여 url에 태우는 것이 아닌 {}로 태워야함
        const categoryId = req.query.categoryId;
        console.log("카테고리 ID : ", categoryId);

        const page = Number(req.query.page ?? 1);
        const size = Number(req.query.size ?? 5);

         if (!Number.isSafeInteger(page) || page < 1 ||
            !Number.isSafeInteger(size) || size < 1 || size > 100) {
            return res.status(400).json({
                message: "page는 1 이상의 정수, size는 1~100 사이의 정수"
            });
        }

        const categories = await filteredCategoryService.getCategories(categoryId, page, size);
    
        return res.status(200).json({
            message: "카테고리 조회 성공",
            data: categories.data,
            pagination: categories.pagination
        });

    } catch (error) {
        console.error("3. 카테고리 조회 오류:", error);
        console.error("SQL 오류:", error.parent?.message);
        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "카테고리 조회에 실패했습니다."
        });
    }
};

module.exports = {
    getCategories,
    getFilteredCategory
};
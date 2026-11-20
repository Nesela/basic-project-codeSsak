const categoryRepository = require("../repository/category.repository");

const getCategories = async (categoryId, page = 1, size = 5) => {

    const {count, rows} = await categoryRepository.findBycategoryId(categoryId, page, size);

    
    console.log(rows);


    return {
        data: rows,
        pagination: {
            page,
            size,
            totalCount: count,
            totalPage: Math.ceil(count / size)
        }
    };
}

module.exports = { getCategories };
import API from "../service/app";

export const searchQuestions = async (keyword, page, size) => {

    const res = await API.get("/questions/search", {
        params: { page : page, size : size, keyword : keyword }
    });
    return res.data;
};

import API from "../service/app";

export const getCategories = async () => {
    const response = await API.get('/categories');

    return response.data;
};
import API from "../service/app";

export const boardList = async (page, size) => {
    try {
        const res = await API.get("/questions", {
            params: {
                page,
                size
            }
        });
        return res.data;
    } catch (e) {
        throw e;
    }

};

export const category = async (categoryId, page, size) => {

    try {
        // questionRouter에 겹치는 경우 존재하여 url 변경
        // HTML/CSS와 같이 /가 존재하는 데이터는 url에서 오류 발생(categoryId가 예시)
        // 따라서 {} 형태로 전달
        const res = await API.get(`/category/questions`,
            {params: { page, size, categoryId}});
        return res.data;
    } catch (e) {
        console.log(e)
        throw e;
    }
}


export const postCategorydetails = async (selectedMain, selectedSub) => {
    try {
        const response = await API.post(`/questions/category/tect_id=${selectedMain}&name=${selectedSub}`)
        console.log(response);
    } catch (e) {
        throw e;
    }

}


export const boardCreate = async (data) => {
    try {
        const res = await API.post("/questions", data);
        return res.data;
    } catch (e) {
        throw e;
    }
}

export const boardDetail = async (id) => {
    try {
        const res = await API.get(`/questions/${id}`);
        return res.data;
    } catch (e) {
        throw e;
    }
};


export const boardViewIncrease = async (id) => {
    try {
        const res = await API.post(`/questions/${id}/view`);
        return res.data;
    } catch (e) {
        throw e;
    }
};

// 수정
export const boardUpdate = async (id, data) => {
    const res = await API.patch(`/questions/${id}`, data);
    return res.data;
};

// 삭제
export const boardDelete = async (id) => {
    const res = await API.delete(`/questions/${id}`);
    return res.data;
};


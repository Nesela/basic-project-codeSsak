import API from "../service/app";

export const getAsk = async(page, size) =>{
    try{
        const res = await API.get("/admin/ask", {params : {page, size}});
        console.log(res);
        return res.data
    }catch(e){
        throw e;
    }
}

export const allUser = async(page, size) =>{
    try{
        const res = await API.get("/admin/all_user", {
            params: {
                page,
                size
            }
        });
        console.log(res);
        return res.data;
    }catch(e){
        throw e;
    }
}

export const askDetail = async (id) =>{
    try{
        const res = await API.get("/admin/ask_detail", {
            params : {
                id
            }
        });
        console.log(res);
        return res.data;
    }catch(e){
        throw e;
    }
}

export const saveInquiryReply = async (id, reply) => {
    const res = await API.patch(
        `/admin/inquiries/${id}/reply`,
        { reply }
    );

    return res.data;
};

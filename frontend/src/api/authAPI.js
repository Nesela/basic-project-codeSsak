import API from "../service/app";

export const isToken = async () => {
    try{
        const result = await API.get('/auth/isToken');
        return result.data;
    }catch(e) {
        throw e;
    }
}

export const apiLogin = async (username, password) => {
    try {
        const res = await API.post('/auth/login', {
            username,
            password
        });
        return res;
    } catch (e) {
        throw e;
    }
}

export const SendCode = async (phone) =>{
    try{
        const res = await API.post('/auth/send-code', {
            phone_num: phone,
        });
        return res;
    }catch(e) {
        throw e;
    }
}

export const verifiedCode = async (phone, code) =>{
    try{
        const res = await API.post('/auth/verify-code', {
            phone_num: phone,
            code: code,
        })
        return res;
    }catch(e) {
        throw e;
    }
}

export const findUsername = async (phone, name) =>{
    try{
        const res = await API.post('/user/findUsername', {
            phone: phone,
            name: name,
        });
        return res;
    }catch(e){
        if(e.response?.status === 404){
            return {
                data: {
                    username: ""
                }
            };
        }
        throw e;
    }
}

export const findPassword = async (phone, username) =>{
    try{
        const res = await API.post('/user/findPassword', {
            phone : phone,
            username : username
        });
        return res;
    }catch(e){
        if(e.response?.status === 404){
            return {
                data: {
                    success: false
                }
            };
        }
        throw e;
    }
}

export const checkNickname = async(nickname) =>{
    try{
        const res = await API.post('/auth/check-nickname', {
            nickname : nickname
        });
        return {
            success: true,
            message:res.data.message
        }
    }catch(e){
        if(e.response?.status === 409){
            return {
                success: false,
                message : e.response.data.message
            };
        }
        throw e;
    }
}

export const register = async(user) =>{
    try{
        const res = await API.post('/auth/register', user);
    }catch(e){
        throw e;
    }
}

export const resetPassword = async(userId, password) =>{
    try{
        const res = await API.post('/user/resetPassword', {id: userId, password : password});
    }catch(e){
        throw e;
    }
}

export const logout = async() => {
    try{
        const res = await API.post('/auth/logout');
    }catch(e){
        throw e;
    }
}

export const myInfo = async() =>{
    try{
        const res = await API.get('/user/me');
        return res;
    }catch(e){
        throw e;
    }
}

export const deleteUser = async() =>{
    try{
        const res = await API.delete('/user/delete');
        return res;
    }catch(e){
        throw e;
    }
}

export const myQuestion = async(page, size) =>{
    try{
        const res = await API.get('/user/question/me', {params : {page, size}});
        return res.data;
    }catch(e){
        throw e;
    }
}

export const myAnswer = async(page, size) =>{
    try{
        const res = await API.get('/user/answer/me',  {params: {page, size}});
        return res.data;
    }catch(e){
        throw e;
    }
}

export const changePassword = async(password, newPassword) => {
    try{
        const res = await API.post('/user/changePassword', {
            password : password,
            newPassword : newPassword,
        });
        return res;
    }catch(e){
        throw e;
    }
}

export const likeAnswer = async(page, size) => {
    try{
        const res = await API.get('/user/like_answer', {params: {page, size}});
        return res.data;
    }catch(e){
        throw e;
    }
}
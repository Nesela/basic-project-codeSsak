const User = require("../model/authModel");
const {Op} = require("sequelize");
const findByUsername = async (username) => {
    return await User.findOne({where: {username: username}});
};

const findByNickname = async (nickname) => {
    return await User.findOne({where: {nickname: nickname}});
};

const findByPhoneNum = async (phone_num) => {
    return await User.findOne({where: {phone_num: phone_num}});
};

const findByPhoneAndName = async (phone, name) =>{
    return await User.findOne({where : {phone_num : phone, name : name}});
};

const findByPhoneUsername = async (phone, username) =>{
    return await User.findOne({where : {phone_num : phone, username : username}});
}

const findById = async (id) => {
    return await User.findByPk(id);
}

//관리자 제외 모든 user 가져오기
const findAll = async (page, size) => {
    const offset = (page - 1) * size;
    const result = await User.findAndCountAll({
        where : {
            is_admin : false
        },
        attributes: {
            exclude : ["password", "refresh_token"]
        },
        limit: size,
        offset : offset,
        order: [["name", "DESC"]]
});

return{
    data: result.rows,
    pagination: {
        page: page,
        size: size,
        totalCount: result.count,
        totalPage: Math.ceil(result.count / size)
    }
}

};


module.exports = {findByUsername, findByNickname, findByPhoneNum, findByPhoneAndName, findByPhoneUsername, findById, findAll};
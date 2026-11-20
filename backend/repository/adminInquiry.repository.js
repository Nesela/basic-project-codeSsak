const AdminInquiry = require("../model/adminInquiryModel");

const findAll = async (page, size) => {
    const offset = (page - 1) * size;
    const result = await AdminInquiry.findAndCountAll({
        limit: size,
        offset: offset,
        order: [["created_at", "DESC"]]
    });
    return {
        data: result.rows,
        pagination: {
            page: page,
            size: size,
            totalCount: result.count,
            totalPage: Math.ceil(result.count / size)
        }
    }
}

const findById = async (id) => {
    const res = await AdminInquiry.findByPk(id);
    console.log("여기는 repo");
    console.log(res);
    return res;
}

const create = async (userId, title, content) => {
    return await AdminInquiry.create({
        user_id: userId,
        title,
        content,
        status: "PENDING"
    });
};

const findByUserId = async (userId) => {
    return await AdminInquiry.findAll({
        where: {
            user_id: userId
        },
        order: [["created_at", "DESC"]]
    });
};

const saveReply = async (inquiryId, adminId, reply) => {
    const inquiry = await AdminInquiry.findByPk(inquiryId);

    if (!inquiry) {
        return null;
    }

    await inquiry.update({
        admin_id: adminId,
        admin_reply: reply,
        status: "ANSWERED",
        replied_at: new Date(),
        updated_at: new Date()
    });

    return inquiry;
};



module.exports = {
    findAll,
    findById,
    create,
    findByUserId,
    saveReply
};
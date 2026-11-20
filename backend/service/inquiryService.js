
const adminInquiryRepository = require("../repository/adminInquiry.repository");

const createInquiry = async (userId, title, content) => {
    if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof content !== "string" ||
        !content.trim()
    ) {
        const error = new Error("문의 제목과 내용을 입력해 주세요.");
        error.status = 400;
        throw error;
    }

    if (title.trim().length > 200) {
        const error = new Error("문의 제목은 200자 이내로 입력해 주세요.");
        error.status = 400;
        throw error;
    }

    return await adminInquiryRepository.create(
        userId,
        title.trim(),
        content.trim()
    );
};

const getMyInquiries = async (userId) => {
    return await adminInquiryRepository.findByUserId(userId);
};

const getMyInquiryDetail = async (userId, inquiryId) => {
    const id = Number(inquiryId);

    if (!Number.isSafeInteger(id) || id < 1) {
        const error = new Error("올바르지 않은 문의 번호입니다.");
        error.status = 400;
        throw error;
    }

    const inquiry = await adminInquiryRepository.findById(id);

    if (!inquiry || inquiry.user_id !== Number(userId)) {
        const error = new Error("문의를 찾을 수 없습니다.");
        error.status = 404;
        throw error;
    }

    return inquiry;
};


module.exports = {
    createInquiry,
    getMyInquiries,
    getMyInquiryDetail
};

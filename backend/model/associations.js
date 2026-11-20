const User = require("./authModel");
const Question = require("./questionsModel");
const Answer = require("./answersModel");
const Category = require("./categoryModel");
const QuestionCategory = require("./questionCategoryModel");
const AdminInquiry = require("./adminInquiryModel");
const UserLog = require("./userLogModel");
const Faq = require("./faqModel");
const Keyword = require("./keywordModel");

// 게시글과 사용자 연결
Question.belongsTo(User, {
    foreignKey: "user_id",
    as: "author"
});

User.hasMany(Question, {
    foreignKey: "user_id",
    as: "questions"
});

// 답변과 사용자 연결
Answer.belongsTo(User, {
    foreignKey: "user_id",
    as: "author"
});

User.hasMany(Answer, {
    foreignKey: "user_id",
    as: "answers"
});

Question.hasMany(QuestionCategory, {
    foreignKey: "question_id"
});

QuestionCategory.belongsTo(Question, {
    foreignKey: "question_id"
});

QuestionCategory.belongsTo(Category, {
    foreignKey: "category_id"
});

// 관리자 문의와 user(회원) 연결 
AdminInquiry.belongsTo(User, {
    foreignKey: "user_id",
    as: "author",
    onDelete: "RESTRICT"
});

User.hasMany(AdminInquiry, {
    foreignKey: "user_id",
    as: "inquiries",
    onDelete: "RESTRICT"
});

// 관리자 문의와 user(관리자) 연결
AdminInquiry.belongsTo(User, {
    foreignKey: "admin_id",
    as: "admin",
    onDelete: "SET NULL"
});

User.hasMany(AdminInquiry, {
    foreignKey: "admin_id",
    as: "answerInquiries",
    onDelete: "SET NULL"
});

// userLog와 user의 연결
UserLog.belongsTo(User, {
    foreignKey: "user_id",
});

User.hasMany(UserLog, {
    foreignKey: "user_id"
})

Faq.hasMany(Keyword, {
    foreignKey: "faq_id"
})

Keyword.belongsTo(Faq,{
    foreignKey: "faq_id"
})

Keyword.belongsTo(Answer, {
    foreignKey: "answers_id"
})

Answer.hasOne(Keyword, {
    foreignKey: "answers_id"
});

module.exports = { User, Question, Answer };
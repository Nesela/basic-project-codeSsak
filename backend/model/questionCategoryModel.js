const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const QuestionCategory = sequelize.define(
    "QuestionCategory",
    {
        question_id: {
            type: DataTypes.INTEGER,
            primaryKey: true
        },
        category_id: {
            type: DataTypes.INTEGER,
            primaryKey: true
        }
    },
    {
        tableName: "question_categories",
        timestamps: false
    }
);

module.exports = QuestionCategory;


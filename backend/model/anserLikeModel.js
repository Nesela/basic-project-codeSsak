const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const AnswerLike = sequelize.define(
    "AnswerLike",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        answers_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },
    {
        tableName: 'answer_like',
        timestamps: false
    }
);

module.exports = AnswerLike;
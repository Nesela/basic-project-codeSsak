const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Answer = sequelize.define(
    'Answer',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        question_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        is_accepted: {
            type: DataTypes.TINYINT,
            allowNull: false,
            defaultValue: false
        }
    }, {
    tableName: 'answers',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Answer;
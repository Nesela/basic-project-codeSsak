const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const keyword = sequelize.define(
    "keyword",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        keyword_ai: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        faq_id: {
            type: DataTypes.INTEGER,
            
        },
        answers_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

    },
    {
        tableName: 'keyword',
        timestamps: false
    }
)

module.exports = keyword;
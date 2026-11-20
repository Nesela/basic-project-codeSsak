const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const faq = sequelize.define(
    "faq",
    {
        id:{
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        title:{
            type: DataTypes.TEXT,
            allowNull: false
        },
        content:{
            type: DataTypes.TEXT,
            allowNull: false
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false
        }
    },
    {
        tableName: 'faq',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    }
    )

    module.exports = faq;
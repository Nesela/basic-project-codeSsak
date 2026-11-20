const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Category = sequelize.define(
    'Category',
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING(30),
            allowNull: true,
            unique: true
        },
        tech_id: {
            type: DataTypes.STRING(30),
            allowNull: true,
        }
    },
    {
        tableName: "categories",
        timestamps: false,
    }
);

module.exports = Category;
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const AdminInquiry = sequelize.define(
    "AdminInquiry",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        title: {
            type: DataTypes.STRING(200),
            allowNull: false
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('PENDING', 'ANSWERED'),
            allowNull: false,
            defaultValue: 'PENDING'
        },
        admin_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        admin_reply: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false
        },
        updated_at: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: null
        },
        replied_at: {
            type: DataTypes.DATE,
            allowNull: true
        }
    }, {
    tableName: 'admin_inquiries',
    timestamps: false
}

)
module.exports = AdminInquiry;
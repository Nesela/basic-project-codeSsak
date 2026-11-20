const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const UserLog = sequelize.define(
    "UserLog",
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
        new_value: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        old_value: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false
        }
    },
    {
        tableName: 'user_log',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    }
)
module.exports = UserLog;
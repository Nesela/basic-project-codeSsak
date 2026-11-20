require('dotenv').config();
// const jwt = require('jsonwebtoken');

// const User = require('../model/authModel');

const authService = require('../service/userService');
const { messageResponseItemSchema } = require('solapi');

// 아이디 찾기
const findUsername = async (req, res) => {
    try {
        const { phone, name } = req.body;

        console.log(phone);
        console.log(name);

        const username = await authService.findUsername(phone, name);

        return res.status(200).json({
            username: username
        });
    } catch (error) {
        if(error.status == 404){
            return res.status(404).json({
                username : "",
                message: "일치하는 회원 정보를 찾을 수 없습니다."
            })
        }
        return res.status(error.status || 500).json({
            message: error.message
        });
    }
}


const findPassword = async (req, res) => {
    try {
        const { phone, username } = req.body;

        const result = await authService.findPassword(phone, username);

        return res.status(200).json({
            userId: result,
            success: true
        });
    } catch (error) {
        if(error.status == 404){
            return res.status(404).json({
                success : false,
                message: "일치하는 회원 정보를 찾을 수 없습니다."
            })
        }
        return res.status(error.status || 500).json({
            messge: error.message
        })
    }
}

const resetPassword = async (req, res) => {
    try {
        const { id, password } = req.body;

        const result = await authService.resetPassword(id, password);

        return res.status(200).json({
            message: "비밀번호가 리셋되었습니다."
        });
    } catch (error) {
        return res.status(500).json({
            message: "비밀번호 리셋을 실패하였습니다."
        })
    }
}


const getMyInfo = async (req, res) => {
    try {

        const userId = req.user.id;


        const user = await authService.getMyInfo(userId);

        return res.status(200).json({
            message: "내 정보 조회 성공",
            data: user
        });
    } catch (error) {
        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "내 정보 조회에 실패했습니다."
        });
    }
};




const getMyQuestions = async (req, res) => {
    try {
        const userId = req.user.id;

        const page = Number(req.query.page ?? 1);
        const size = Number(req.query.size ?? 5);

        if (!Number.isSafeInteger(page) || page < 1 ||
            !Number.isSafeInteger(size) || size < 1 || size > 100) {
            return res.status(400).json({
                message: "page는 1 이상의 정수, size는 1~100 사이의 정수"
            });
        }

        const result = await authService.getMyQuestions(userId, page, size);

        return res.status(200).json({
            message: "작성한 질문 조회 성공",
            data: result.data,
            pagination: result.pagination
        });

    } catch (error) {
        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "작성한 질문 조회에 실패했습니다."
        });
    }
};




const getMyAnswers = async (req, res) => {
    try {
        const userId = req.user.id;

        const page = Number(req.query.page ?? 1);
        const size = Number(req.query.size ?? 5);

        if (!Number.isSafeInteger(page) || page < 1 ||
            !Number.isSafeInteger(size) || size < 1 || size > 100) {
            return res.status(400).json({
                message: "page는 1 이상의 정수, size는 1~100 사이의 정수."
            });
        }

        const result = await authService.getMyAnswers(userId, page, size);

        return res.status(200).json({
            message: "작성한 답변이 조회되었습니다",
            data: result.data,
            pagination: result.pagination
        });

    } catch (error) {
        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "작성한 답변 조회에 실패했습니다."
        });
    }
};


const changePassword = async (req, res) => {
    try {
        const userId = req.user.id;
        const { password, newPassword } = req.body;

        await authService.changePassword(
            userId,
            password,
            newPassword
        );

        return res.status(200).json({
            message: "비밀번호가 변경되었습니다."
        });

    } catch (error) {
        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "비밀번호 변경에 실패했습니다."
        });
    }
};


const deleteUser = async (req, res) => {
    try {
        const userId = req.user.id;

        await authService.deleteUser(userId);

        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict"
        };

        return res
            .clearCookie("accessToken", cookieOptions)
            .clearCookie("refreshToken", cookieOptions)
            .status(200)
            .json({
                message: "회원 탈퇴가 완료되었습니다."
            });

    } catch (error) {
        console.error("회원 탈퇴 오류:", error);

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "회원 탈퇴에 실패했습니다."
        });
    }
};








module.exports = {
    findUsername,
    findPassword,
    resetPassword,
    getMyInfo,
    getMyQuestions,
    getMyAnswers,
    changePassword,
    deleteUser
};
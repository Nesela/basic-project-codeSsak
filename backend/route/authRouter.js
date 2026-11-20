const express = require("express");

const authController = require("../controller/authController");
const {validateRegister} = require("../middleware/validationMiddleware");
const { vaildateLogin, verifyAccessToken } = require("../middleware/authMiddleware")
const router = express.Router();
router.get("/auth/isToken", verifyAccessToken, (req, res) =>{
    return res.status(200).json({
        message:"인증 성공",
        user:req.user,
        is_admin:req.user.is_admin
    });
});
router.post("/auth/check-nickname", authController.nicknameCheck);
router.post("/auth/register", validateRegister, authController.register);
router.post("/auth/send-code", authController.sendVerificationCode);
router.post("/auth/verify-code", authController.verifyCode);
router.post("/auth/login", vaildateLogin, authController.login);
router.post("/auth/logout", (req, res, next) => {
    console.log("로그아웃 라우터 도착!");
    next();
}, authController.logout);
//router.post("/auth/logout", authController.logout);

module.exports = router;
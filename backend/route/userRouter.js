const express = require('express');
const router = express.Router();


const userController = require("../controller/userController");

const { verifyAccessToken } = require("../middleware/authMiddleware");



router.post("/user/findUsername", userController.findUsername);
router.post("/user/findPassword", userController.findPassword);
router.post("/user/resetPassword", userController.resetPassword);

router.get("/user/me", verifyAccessToken, userController.getMyInfo);


router.post(
    "/user/changePassword",
    verifyAccessToken,
    userController.changePassword
);



router.get("/user/question/me", verifyAccessToken, userController.getMyQuestions);

router.get("/user/answer/me", verifyAccessToken, userController.getMyAnswers);

router.delete(
    "/user/delete",
    verifyAccessToken,
    userController.deleteUser
);





module.exports = router;
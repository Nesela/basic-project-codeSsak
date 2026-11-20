const express = require("express");
const router = express.Router();

const {verifyAccessToken} = require("../middleware/authMiddleware");
const answerLikeController = require("../controller/answerLikeController");

router.post(`/questions/:questionId/answers/:answerId/like`, verifyAccessToken, answerLikeController.userLike)
router.get("/user/like_answer", verifyAccessToken, answerLikeController.getMyLikedAnswers);
module.exports = router;
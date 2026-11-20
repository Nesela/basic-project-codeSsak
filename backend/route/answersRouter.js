const express = require("express");
const router = express.Router();

const { verifyAccessToken } = require("../middleware/authMiddleware");
const answerController = require("../controller/answersController");

router.post("/questions/:questionId/answers", verifyAccessToken, answerController.createAnswer);

router.put("/questions/:questionId/answers/:answerId", verifyAccessToken, answerController.updateAnswer)
router.delete("/questions/:questionId/answers/:answerId" ,verifyAccessToken, answerController.deleteAnswer)

router.patch(
    "/questions/:questionId/answers/:answerId/accept",
    verifyAccessToken,
    answerController.acceptAnswer
);

module.exports = router;
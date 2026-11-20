const express = require("express");

const {verifyAccessToken} = require("../middleware/authMiddleware");
const questionsController = require("../controller/questionsController");
const router = express.Router();

router.get("/questions/search", verifyAccessToken, questionsController.searchQuestionList);
router.get("/questions/:questionId", verifyAccessToken, questionsController.questionDetail);

router.get("/questions", verifyAccessToken, questionsController.questionList);

router.post("/questions",verifyAccessToken, questionsController.postQuestion);

router.patch("/questions/:questionId", verifyAccessToken, questionsController.questionModi);
router.delete("/questions/:questionId", verifyAccessToken, questionsController.questionDelete);

router.post(
    "/questions/:questionId/view",
    verifyAccessToken,
    questionsController.increaseQuestionView
);

module.exports = router;
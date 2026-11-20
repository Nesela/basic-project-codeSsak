const express = require("express");
const router = express.Router();

const {verifyAccessToken} = require("../middleware/authMiddleware");
const faqController = require("../controller/faqController");

// router.get("/questions/search", verifyAccessToken, faqController.);


// FAQ 전체 조회
router.get("/faq", faqController.getFaqList);

// FAQ 상세 조회
router.get("/faq/:id", faqController.getFaqDetail);

module.exports = router;
const express = require("express");
const router = express.Router();

const { verifyAccessToken } = require("../middleware/authMiddleware");
const adminController = require("../controller/adminController.js");

router.get("/admin/ask", verifyAccessToken, adminController.adminAsk);
router.get("/admin/all_user", verifyAccessToken, adminController.allUser);
router.get("/admin/ask_detail", verifyAccessToken, adminController.askDetail);


router.patch(
    "/admin/inquiries/:id/reply",
    verifyAccessToken,
    adminController.saveInquiryReply
);


module.exports = router;
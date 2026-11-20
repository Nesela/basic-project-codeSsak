 const express = require("express");
 const router = express.Router();

 const {verifyAccessToken} = require("../middleware/authMiddleware");
 const inquiryController = require("../controller/inquiryController");

 router.post(
    "/inquiries",
    verifyAccessToken,
    inquiryController.createInquiry


 );

router.get(
    "/inquiries/me",
    verifyAccessToken,
    inquiryController.getMyInquiries
);



router.get(
    "/inquiries/:id",
    verifyAccessToken,
    inquiryController.getMyInquiryDetail
);

 module.exports = router ;

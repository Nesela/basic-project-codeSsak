const express = require("express");
const router = express.Router();
const { verifyAccessToken } = require("../middleware/authMiddleware");


const categoryController = require("../controller/categoryController");
const categoryfilterController = require("../controller/categoryController")

router.get("/categories", verifyAccessToken, categoryController.getCategories);
// router가 questionRouter에서 /quetion이 존재하여 해당 router로 빠지는 상황 발생 높음
// 따라서 url 변경
router.get("/category/questions", verifyAccessToken, categoryfilterController.getFilteredCategory);


module.exports = router;


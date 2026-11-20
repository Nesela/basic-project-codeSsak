const express =require("express");
const cors = require("cors");
const inquiryRouter = require("../route/inquiryRouter");
const {connectRedis}  = require("../config/redis");

const authRouter = require("../route/authRouter");
const userRouter = require("../route/userRouter");
const questionsRouter = require("../route/questionsRouter");
const cookieParser = require("cookie-parser");
const answersRouter = require("../route/answersRouter");
const answersLikeRouter = require("../route/answersLikeRouter");
const adminRouter = require("../route/adminRouter");
const categoryRouter = require("../route/categoryRouter");
const faqRouter = require("../route/faqRouter");


require("../config/db");
require("../model/associations");

const app = express();

const PORT = 3000;
const HOST = "127.0.0.1";

//로그인 시 오류 발생하여 코드 수정(알아봐야함,,,)
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

app.use(cookieParser());

app.use("/api", answersLikeRouter);
app.use("/api", answersRouter);
app.use("/api", authRouter);
app.use("/api", userRouter);
app.use("/api", questionsRouter);
app.use("/api", adminRouter);
app.use("/api", categoryRouter);
app.use("/api", inquiryRouter);
app.use("/api", faqRouter);


const startServer = async ()=>{
    try{
        await connectRedis();

        app.listen(PORT, ()=>{
        console.log(`서버 연결 완료 : http://${HOST}:${PORT}`);
        });

    } catch (err) {
        console.error("서버 실행 실패: ", err);
    }
}

startServer();

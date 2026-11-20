
const authService = require("../service/authService");
const jwt = require("jsonwebtoken");
const User = require("../model/authModel");


const vaildateLogin = (req, res, next) => {
    const { username, password } = req.body;

    if (!username || typeof username !== "string" || username.trim() === "") {
        return res.status(400).json({
            error: "아이디를 입력해 주세요."
        });
    }

    if (!password || typeof password !== "string" || password.trim() === "") {
        return res.status(400).json({
            error: "비밀번호를 입력해 주세요."
        });
    }

    next();
};


const checkActiveUser = async (userId) => {
    if (!userId) {
        const error = new Error("로그인이 필요합니다.");
        error.status = 401;
        throw error;
    }

    const user = await User.findByPk(userId);

    if (!user || user.deleted_at != null) {
        const error = new Error("탈퇴했거나 존재하지 않는 회원입니다.");
        error.status = 401;
        throw error;
    }

    return user;
};


const verifyAccessToken = async (req, res, next) => {
    const accessToken = req.cookies?.accessToken;
    console.log("accessToken 입니다.");
    console.log(accessToken);
    try {
        if (accessToken) {
            try {
                const decoded = jwt.verify(
                    accessToken,
                    process.env.ACCESS_TOKEN_SECRET
                );
                console.log("decoded입니다.");
                console.log(decoded);

                await checkActiveUser(decoded.id);

                req.user = decoded;
                return next();

            } catch (error) {

                if (error.status === 401) {
                    return res.status(401).json({
                        error: error.message
                    });
                }


                if (error.name !== "TokenExpiredError") {
                    return res.status(401).json({
                        error: "유효하지 않은 토큰입니다."
                    });
                }
            }
        }


        const refreshToken = req.cookies?.refreshToken;
        console.log("refreshToken입니다.", refreshToken);
        if (!refreshToken) {
            return res.status(401).json({
                error: "로그인이 필요합니다."
            });
        }

        
        const newAccessToken = await authService.refreshAccessToken(
            req,
            res
        );

        const decoded = jwt.verify(
            newAccessToken,
            process.env.ACCESS_TOKEN_SECRET
        );


        await checkActiveUser(decoded.id);

        req.user = decoded;
        return next();

    } catch (error) {
        return res.status(error.status || 401).json({
            error: error.status
                ? error.message
                : "유효하지 않거나 만료된 토큰입니다."
        });
    }
};

module.exports = {
    vaildateLogin,
    verifyAccessToken
};

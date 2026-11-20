const validateRegister = (req, res, next)=>{
    const {username, password, name, phone_num, nickname, user_type} = req.body;

    if (!username || username.trim() === "") {
        return res.status(400).json({error: "아이디를 입력해 주세요"});
    }
    if (!password || password.trim() === "") {
        return res.status(400).json({error: "비밀번호를 입력해 주세요"});
    }
    if (!name || name.trim() === "") {
        return res.status(400).json({error: "이름을 입력해 주세요"});
    }
    if (!phone_num || phone_num.trim() === "") {
        return res.status(400).json({error: "전화번호를 입력해 주세요"});
    }
    if (!nickname || nickname.trim() === "") {
        return res.status(400).json({error: "닉네임을 입력해 주세요"});
    }
    if (!user_type) {
        return res.status(400).json({error: "유저타입을 선택해 주세요"});
    }
    if (password.length < 4) {
        return res.status(400).json({error: "비밀번호의 길이는 4글자 이상으로 입력해 주세요"});
    }

    next();
}

const validateQuestion = (req, res, next) => {
    const {title, content} = req.body;

    if (!title || title.trim() === "") {
        return res.status(400).json({error: "제목을 입력해 주세요"});
    }
    if (!content || content.trim() === "") {
        return res.status(400).json({error: "내용을 입력해 주세요"});
    }

    next();
}


module.exports = {
    validateRegister,
    validateQuestion
};
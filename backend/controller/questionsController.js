const { compareSync } = require('bcrypt');
const questionsService = require('../service/questionsService');

const postQuestion = async (req, res) => {
    if(!req.user) {
        return res.status(401).json({message: "로그인 필요함"});
    }

    const { title, content, selectedSub } = req.body;

    if (!title || !content) {
        return res.status(400).json({message: "제목이나 내용이 비어있음"});
    }

    if (title.length > 200) {
        return res.status(400).json({ message: "제목은 200자 미만으로 입력"});
    }

    try {
        const userId = req.user.id

        const newQuestion = await questionsService.postQuestion({
            user_id: userId,
            title,
            content,
            selectedSub
        });

        return res.status(201).json({message: "포스팅 완료", data: newQuestion })


    } catch(e) {
        //return res.status(500).json({message: "질문작성 에러 발생"});
        console.error("게시글 등록 Controller 오류:", e);

        return res.status(500).json({
            message: "질문작성 에러 발생",
            error: e.message
        });
    }
}

const questionList = async (req, res) => {
    try {
        console.log('aaa');
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 10;

        if (
            !Number.isInteger(page) || page < 1 ||
            !Number.isInteger(size) || size < 1
        ) {
            return res.status(400).json({
                message: "잘못된 페이지 요청입니다."
            });
        }

        const result = await questionsService.questionList(page, size);

        return res.status(200).json({
            message: "게시글 목록 조회 성공",
            data: result.data,
            pagination: result.pagination
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "게시글 목록 조회 실패"
        });
    }
};


const searchQuestionList = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const size = Number(req.query.size) || 10;
        const keyword = req.query.keyword;

        if (
            !Number.isInteger(page) || page < 1 ||
            !Number.isInteger(size) || size < 1
        ) {
            return res.status(400).json({
                message: "잘못된 페이지 요청입니다."
            });
        }

        const result = await questionsService.searchQuestionList(page, size, keyword);

        return res.status(200).json({
            message: "게시글 목록 조회 성공",
            data: result.data,
            pagination: result.pagination
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "게시글 목록 조회 실패"
        });
    }
};



const questionDetail = async (req, res) => {
  const {questionId} = req.params;
  const user_id = req.user.id;
  try {
    const result = await questionsService.questionDetail(questionId, user_id);

    if (!result.question) {
      return res.status(404).json({
        message: "게시글을 찾을 수 없습니다."
      });
    }

    return res.status(200).json({
      message: "게시글 상세 조회 성공",
      data: result
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "게시글 조회 중 오류가 발생했습니다."
    });
  }
};



const questionModi = async (req, res) => {
    try {
        const { questionId } = req.params;
        const { title, content } = req.body;
        const user_id = req.user.id;

        await questionsService.questionModi(
            questionId,
            title,
            content,
            user_id
        );

        return res.status(200).json({
            message: "질문 수정 성공"
        });
    } catch (err) {
        console.error("질문 수정 오류:", err);

        return res.status(err.status || 500).json({
            message: err.status ? err.message : "질문 수정 실패"
        });
    }
};

const questionDelete = async (req, res) => {
    try {
        const { questionId } = req.params;
        const user_id = req.user.id;

        await questionsService.questionDelete(questionId, user_id);

        return res.status(200).json({
            message: "질문 삭제 성공"
        });
    } catch (err) {
        console.error("질문 삭제 오류:", err);

        return res.status(err.status || 500).json({
            message: err.status ? err.message : "질문 삭제 실패"
        });
    }
};

const increaseQuestionView = async (req, res) => {
    try {
        const { questionId } = req.params;

        const result = await questionsService.increaseViewCount(questionId);

        return res.status(200).json({
            message: "조회수 증가 성공",
            data: result
        });
    } catch (error) {
        console.error("조회수 증가 오류:", error);

        return res.status(error.status || 500).json({
            message: error.message || "조회수 증가 실패"
        });
    }
};

module.exports ={
    postQuestion,
    questionList,
    questionDetail,
    questionModi,
    questionDelete,
    increaseQuestionView,
    searchQuestionList
}
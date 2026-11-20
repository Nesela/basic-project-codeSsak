import API from "../service/app";

export const answerAdopt = async (questionId, answerId) => {
    const res = await API.patch(
        `/questions/${questionId}/answers/${answerId}/accept`
    );

    return res.data;
};

//댓글 생성
export const answerCreate = async (questionId, content) => {
  const res = await API.post(
    `/questions/${questionId}/answers`,{
      content : content
    }
  );
  console.log(res);
  return res.data;
}


// 답변 수정
export const answerUpdate = async (questionId, answerId, content) => {
    const res = await API.put(
        `/questions/${questionId}/answers/${answerId}`,
        {
            content: content
        }
    );

    return res.data;
};

// 답변 삭제
export const answerDelete = async (questionId, answerId) => {
    const res = await API.delete(
        `/questions/${questionId}/answers/${answerId}`
    );

    return res.data;
};

export const answerLike = async (questionId, answerId) => {
    const res = await API.post(
        `/questions/${questionId}/answers/${answerId}/like`
    );

    return res.data;
};
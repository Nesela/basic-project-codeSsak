import { useState } from "react";
import { answerAdopt } from "../api/answerAPI";
import "../css/AnswerAdopted.css";

const AnswerAdopted = ({
  questionId,
  answerId,
  isOwner,
  isSolved,
  isAccepted,
  onAdoptSuccess
}) => {
  const [loading, setLoading] = useState(false);

  // 작성자가 아니거나 이미 해결된 질문이면 버튼 숨김
  if (!isOwner || isSolved) {
    return null;
  }

  const handleAdopt = async () => {
    if (loading) return;

    const confirmed = window.confirm(
      "답변 채택시 변경이 불가능합니다.\n채택하시겠습니까?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);

      console.log("질문 ID:", questionId);
      console.log("답변 ID:", answerId);

      const result = await answerAdopt(questionId, answerId);


      await onAdoptSuccess?.();


      alert("답변이 채택되었습니다.");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "답변 채택에 실패했습니다."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className="answer-adopt-btn"
      type="button"
      onClick={handleAdopt}
      disabled={loading || isAccepted}
    >
      {loading ? "처리 중..." : "채택하기"}
    </button>
  );
};

export default AnswerAdopted;
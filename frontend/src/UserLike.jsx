import React from "react";
import { answerLike } from "./api/answerAPI";

const AnswerLike = ({ questionId, answerItem, onLikeSuccess }) => {

    const userLike = async () => {
        try {
            const res = await answerLike(questionId, answerItem.id)

            if (onLikeSuccess) {
                onLikeSuccess(answerItem.id, res.like, res.likeCount);
            }
        } catch (e) {
            const errorMessage = e.response?.data?.message || "좋아요를 실패했습니다";
            alert(errorMessage);
        }

    };

    return (
        <button type="button" className="answerLikeBtn" onClick={userLike}>
            {answerItem.isLiked ? "❤️" : "🤍"} 좋아요 {answerItem.likeCount ?? 0}
        </button>
    );
};

export default AnswerLike;
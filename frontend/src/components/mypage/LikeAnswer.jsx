import { useEffect, useState } from "react";
import { likeAnswer } from "./../../api/authAPI";
const LikeAnswer = () => {
  const [likeAnswers, setLikeAnswers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  useEffect(() => {
    const getLikeAnswers = async (page) => {
      try {
        const res = await likeAnswer(page, 5);
        setLikeAnswers(res.data);
        setTotalPage(res.pagination.totalPage);
      } catch (e) {
        console.log(e);
      }
    };
    getLikeAnswers(page);
  }, [page]);
  return (
    <section className="board-container">
      <div className="board-header">
        <h2>좋아요 누른 댓글</h2>
      </div>

      {/* 게시글 표 */}
      <div className="board-table-wrapper">
        <table className="board-table">
          <thead>
            <tr>
              <th>내용</th>
              <th>작성자</th>
              <th>작성일</th>
            </tr>
          </thead>

          <tbody>
            {likeAnswers.map((likeAnswer) => (
              <tr key={likeAnswer.id}>
                <td>{likeAnswer.content}</td>
                {/*작성자 > 백엔드에서 어떻게 가져오는지 확인한 후 진행 예정*/}
                <td>{likeAnswer.user}</td>

                <td>
                  {likeAnswer.created_at
                    ? new Date(likeAnswer.created_at).toLocaleDateString(
                        "ko-KR",
                      )
                    : "-"}
                </td>
              </tr>
            ))}
            {likeAnswers.length === 0 && (
              <tr>
                <td colSpan="5" className="board-empty">
                  좋아요 누른 답변이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        {Array.from({ length: totalPage }, (_, i) => i + 1).map((num) => (
          <button
            key={num}
            onClick={() => {
              setPage(num);
            }}
          >
            {num}
          </button>
        ))}
      </div>
    </section>
  );
};

export default LikeAnswer;

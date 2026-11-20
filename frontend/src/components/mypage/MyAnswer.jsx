import { useEffect, useState } from "react";
import { myAnswer } from "./../../api/authAPI";
const MyAnswer = () => {
const [myAnswers, setMyAnswers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  useEffect(() => {
    const answerGet = async (page) => {
      try {
        const res = await myAnswer(page, 5);
        setMyAnswers(res.data);
        setTotalPage(res.pagination.totalPage);
      } catch (e) {
        console.log(e);
      }
    };
    answerGet(page);
  }, [page]);
  return (
    <section className="board-container">
      <div className="board-header">
        <h2>내가 쓴 답변</h2>
      </div>

      {/* 게시글 표 */}
      <div className="board-table-wrapper">
        <table className="board-table">
          <thead>
            <tr>
              <th>내용</th>
              <th>채택여부</th>
              <th>작성일</th>
            </tr>
          </thead>

          <tbody>
            {myAnswers.map((myAnswer) => (
              <tr key={myAnswer.id}>
                <td>{myAnswer.content}</td>
                <td>{myAnswer.is_accepted ? "⭕" : "❌"}</td>

                <td>
                  {myAnswer.created_at
                    ? new Date(myAnswer.created_at).toLocaleDateString(
                        "ko-KR",
                      )
                    : "-"}
                </td>
              </tr>
            ))}
            {myAnswers.length === 0 && (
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

export default MyAnswer;

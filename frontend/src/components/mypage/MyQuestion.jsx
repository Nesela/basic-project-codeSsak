import { useEffect, useState } from "react";
import { myQuestion } from "./../../api/authAPI";
import { Link } from "react-router-dom";

const MyQuestion = () => {
  const [myQuestions, setMyQuestions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  useEffect(() => {
    const questionGet = async (page) => {
      try {
        const res = await myQuestion(page, 5);
        setMyQuestions(res.data);
        setTotalPage(res.pagination.totalPage);
      } catch (e) {
        console.log(e);
      }
    };
    questionGet(page);
  },[page]);
  return (
    <section className="board-container">
      <div className="board-header">
        <h2>내가 쓴 게시글</h2>
        </div>

      {/* 게시글 표 */}
      <div className="board-table-wrapper">
        <table className="board-table">
          <thead>
            <tr>
              <th>번호</th>
              <th>제목</th>
              <th>작성일</th>
              <th>해결여부</th>
            </tr>
          </thead>

          <tbody>
            {myQuestions.map((myQuestion) => (
              <tr key={myQuestion.id}>
                <td>{myQuestion.id}</td>

                <td className="board-title">
                  <Link to={`/questions/${myQuestion.id}`}>{myQuestion.title}</Link>
                </td>

                <td>
                  {myQuestion.created_at
                    ? new Date(myQuestion.created_at).toLocaleDateString("ko-KR")
                    : "-"}
                </td>
                <>
                {myQuestion.is_solved ? (
                  <td>⭕</td>
                ) : (
                  <td>❌</td>
                )
                }
                </>
              </tr>
            ))}
            {myQuestions.length === 0 && (
              <tr>
                <td colSpan="4" className="board-empty">
                  게시글이 없습니다.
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
export default MyQuestion;

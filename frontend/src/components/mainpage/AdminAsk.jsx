import { use, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getAsk } from "../../api/adminAPI";

const AdminAsk = ({ userInfo, setMenu }) => {
  const [adminAnswers, setAdminAnswers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    boardListGet(1);
  },[]);

  const boardListGet = async (page) => {
    try {
      const res = await getAsk(page, 5);
      console.log(res);
      setAdminAnswers(res.data);
      setTotalPage(res.pagination.totalPage);
    } catch (error) {
      console.log(error);
    }
  };

  const pageChange = async (num) => {
    try {
      let res;
      res = await boardListGet(num);
      setAdminAnswers(res.data);
      setTotalPage(res.pagination.totalPage);
      setPage(num);
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <>
      {userInfo ? (
        <section className="board-container">
          <div className="board-header">
            <h2>문의 현황(관리자 전용)</h2>
          </div>
          {/* 게시글 표 */}
          <div className="board-table-wrapper">
            <table className="board-table">
              <thead>
                <tr>
                  <th>번호</th>
                  <th>문의자</th>
                  <th>제목</th>
                  <th>해결 여부</th>
                  {/* <th>답변</th> */}
                  <th>답변일</th>
                </tr>
              </thead>

              <tbody>
                {adminAnswers.map((adminAnswer, index) => (
                  <tr key={adminAnswer.id}>
                    <td>{(page - 1) * 5 + index + 1}</td>
                    <td>{adminAnswer.user_id}</td>
                    <td className="board-title">
                      <Link to={`/ask/${adminAnswer.id}`}>
                        {adminAnswer.title}
                      </Link>
                    </td>

                    <td>{adminAnswer.status == "ANSWERED" ? "⭕" : "❌"}</td>

                    {/* <td>{adminAnswer.admin_reply}</td> */}
                    <td>{adminAnswer.replied_at
                    ? new Date(adminAnswer.replied_at).toLocaleDateString(
                        "ko-KR",
                      )
                    : "-"}</td>
                  </tr>
                ))}
                {adminAnswers.length === 0 && (
                  <tr>
                    <td colSpan="6" className="board-empty">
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
                  pageChange(num);
                }}
              >
                {num}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <h1>회원입니다.</h1>
      )}
    </>
  );
};
export default AdminAsk;

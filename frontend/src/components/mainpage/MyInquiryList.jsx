
import { useEffect, useState } from "react";
import { getMyInquiries } from "../../api/inquiryAPI";

const MyInquiryList = ({ onWrite, onDetail }) => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadInquiries = async () => {
      try {
        const res = await getMyInquiries();
        setInquiries(res.data);
      } catch (err) {
        console.error("내 문의 목록 조회 오류:", err);
        setError("문의 목록을 불러오지 못했습니다.");
      } finally {
        setLoading(false);
      }
    };

    loadInquiries();
  }, []);

  return (
    <section className="board-container">
      <div className="board-header">
        <h2>내 문의 현황</h2>
        <button type="button" onClick={onWrite}>
          문의 작성
        </button>
      </div>

      {loading ? (
        <p>문의 목록을 불러오는 중입니다.</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div className="board-table-wrapper">
          <table className="board-table">
            <thead>
              <tr>
                <th>번호</th>
                <th>제목</th>
                <th>상태</th>
                <th>작성일</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inquiry, index) => (
                <tr key={inquiry.id}>
                  <td>{inquiries.length - index}</td>
                  <td className="board-title">
                    <button
                      type="button"
                      onClick={() => onDetail(inquiry.id)}
                      style={{
                        border: "none",
                        background: "none",
                        cursor: "pointer",
                        textAlign: "left"
                      }}
                    >
                      {inquiry.title}
                    </button>
                  </td>
                  <td>
                    {inquiry.status === "ANSWERED" ? "답변 완료" : "답변 대기"}
                  </td>
                  <td>
                    {new Date(inquiry.created_at).toLocaleDateString("ko-KR")}
                  </td>
                </tr>
              ))}

              {inquiries.length === 0 && (
                <tr>
                  <td colSpan={4} className="board-empty">
                    작성한 문의가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default MyInquiryList;

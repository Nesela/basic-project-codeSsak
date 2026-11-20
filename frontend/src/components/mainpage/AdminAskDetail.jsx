import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { askDetail, saveInquiryReply } from "../../api/adminAPI";
import { useNavigate } from "react-router-dom";
const AdminAskDetail = () => {
  const [ask, setAsk] = useState([]);
  const [checkAsk, setCheckAsk] = useState(false);
  const [answer, setAnswer] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();
  useEffect(() => {
    const getDeatil = async () => {
      const res = await askDetail(id);
      setAsk(res.data);
    };
    getDeatil();
  }, []);

  const save = async () => {
    if (!answer.trim()) {
      alert("답변 내용을 입력해 주세요.");
      return;
    }

    try {
      const res = await saveInquiryReply(id, answer.trim());

      alert("답변이 등록되었습니다.");

      setAsk(res.data);
      setCheckAsk(false);
      setAnswer("");
      navigate("/", {
        state: {menu:"question"}
      })
    } catch (error) {
      console.error("답변 등록 오류:", error);

      alert(
        error.response?.data?.message ||
        "답변 등록 중 오류가 발생했습니다."
      );
    }
  };

  return (
    <div className="mypage-container">
      {/* 왼쪽 사이드바 */}
      {/* <aside className="mypage-sidebar">
        <div className="sidebar-menu">
          <button onClick={goToBoard}>게시판</button>

          <button onClick={goToFAQ}>FAQ 게시판</button>

          <button onClick={goToAdminAsk}>관리자 문의</button>
        </div>
      </aside> */}
      {/* 오른쪽 FAQ 상세 내용 */}
      <main className="mypage-content">
        {!ask ? (
          <div className="faq-detail-container">
            <h2>ASK를 찾을 수 없습니다.</h2>

            {/* <button className="faq-back-btn" onClick={goToFAQ}>
              FAQ 목록으로 돌아가기
            </button> */}
          </div>
        ) : (
          <div className="faq-detail-container">
            <h2 className="faq-detail-title">{ask.title}</h2>

            <hr />

            <div className="faq-detail-content">{ask.content}</div>

            {ask.status === "ANSWERED" && (
              <div className="admin-answer-section">
                <h3>관리자 답변</h3>

                <div className="admin-answer-content">
                  {ask.admin_reply}
                </div>

                {/* {ask.replied_at && (
                  <p className="admin-answer-date">
                    답변 등록일: {new Date(ask.replied_at).toLocaleString("ko-KR")}
                  </p>
                )} */}
              </div>
            )}


            {ask.status === "PENDING" && (
              <div className="admin-answer-section">
                {!checkAsk ? (
                  <button
                    className="faq-back-btn"
                    onClick={() => setCheckAsk(true)}
                  >
                    답변 하기
                  </button>
                ) : (
                  <div className="admin-answer-write">
                    <h3>관리자 답변 작성</h3>

                    <textarea
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="문의에 대한 답변을 입력해주세요."
                      rows={6}
                      style={{
                        width: "100%",
                        padding: "12px",
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        resize: "vertical",
                        boxSizing: "border-box",
                      }}
                    />

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "10px",
                        marginTop: "12px",
                      }}
                    >
                      <button
                        className="faq-back-btn"
                        onClick={() => {
                          setCheckAsk(false);
                          setAnswer("");
                        }}
                      >
                        취소
                      </button>

                      <button
                        className="faq-back-btn"
                        onClick={save}
                      >
                        답변 등록
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* <div className="faq-detail-button">
              <button className="faq-back-btn" onClick={goToFAQ}>
                목록으로
              </button>
            </div> */}
          </div>
        )}
      </main>
    </div>
  );
};
export default AdminAskDetail;

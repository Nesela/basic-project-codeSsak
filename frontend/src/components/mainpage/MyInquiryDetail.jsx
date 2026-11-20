
import { useEffect, useState } from "react";
import { getMyInquiryDetail } from "../../api/inquiryAPI";

const MyInquiryDetail = ({ inquiryId, onBack }) => {
    const [inquiry, setInquiry] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDetail = async () => {
            setLoading(true);
            setError("");

            try {
                const res = await getMyInquiryDetail(inquiryId);
                setInquiry(res.data);
            } catch (err) {
                console.error("문의 상세 조회 오류:", err);
                setError(
                    err.response?.data?.message ||
                    "문의 내용을 불러오지 못했습니다."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDetail();
    }, [inquiryId]);

    if (loading) {
        return <p>문의 내용을 불러오는 중입니다.</p>;
    }

    if (error) {
        return (
            <section className="board-container">
                <p>{error}</p>
                <button type="button" onClick={onBack}>
                    목록으로
                </button>
            </section>
        );
    }

    if (!inquiry) {
        return <p>문의를 찾을 수 없습니다.</p>;
    }

    return (
        <section className="board-container">
            <div className="board-header">
                <h2>내 문의 상세</h2>
            </div>

            <div className="faq-detail-container">

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "16px",
                        flexWrap: "wrap"
                    }}
                >
                    <h3
                        className="faq-detail-title"
                        style={{
                            margin: 0,
                            color: "#2FA83D"
                        }}
                    >
                        {inquiry.title}
                    </h3>

                    <span style={{ color: "#888", fontSize: "13px" }}>
                        작성일: {new Date(inquiry.created_at).toLocaleString("ko-KR")}
                    </span>
                </div>


                <p>
                    상태:{" "}
                    {inquiry.status === "ANSWERED" ? "답변 완료" : "답변 대기"}
                </p>



                <hr />


                <div
                    className="faq-detail-content"
                    style={{
                        whiteSpace: "pre-wrap",
                        backgroundColor: "#F7FAF7",
                        padding: "24px",
                        borderRadius: "10px",
                        border: "1px solid #E5EEE5",
                        lineHeight: "1.8",
                        color: "#333",
                        minHeight: "100px",
                        boxSizing: "border-box"
                    }}
                >
                    {inquiry.content}
                </div>


                <hr />

                {inquiry.status === "ANSWERED" ? (
                    <div className="admin-answer-section">

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: "16px",
                                flexWrap: "wrap",
                                marginBottom: "16px"
                            }}
                        >
                            <h3
                                style={{
                                    margin: 0,
                                    color: "#2FA83D",
                                    fontSize: "18px",
                                    fontWeight: 700
                                }}
                            >
                                관리자 답변
                            </h3>

                            {inquiry.replied_at && (
                                <span style={{ color: "#888", fontSize: "13px" }}>
                                    답변 등록일: {new Date(inquiry.replied_at).toLocaleString("ko-KR")}
                                </span>
                            )}
                        </div>



                        <div
                            style={{
                                whiteSpace: "pre-wrap",
                                backgroundColor: "#F0F8F0",
                                padding: "24px",
                                borderRadius: "10px",
                                border: "1px solid #DCECDC",
                                borderLeft: "4px solid #2FA83D",
                                lineHeight: "1.8",
                                color: "#333",
                                minHeight: "80px",
                                boxSizing: "border-box"
                            }}
                        >
                            {inquiry.admin_reply}
                        </div>



                    </div>
                ) : (
                    <p>아직 관리자 답변이 등록되지 않았습니다.</p>
                )}


                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        marginTop: "24px"
                    }}
                >
                    <button
                        type="button"
                        onClick={onBack}
                        style={{
                            padding: "11px 26px",
                            backgroundColor: "#2FA83D",
                            color: "#FFFFFF",
                            border: "1px solid #2FA83D",
                            borderRadius: "8px",
                            fontSize: "14px",
                            fontWeight: 600,
                            cursor: "pointer"
                        }}
                    >
                        목록으로
                    </button>
                </div>

            </div>
        </section>
    );
};

export default MyInquiryDetail;

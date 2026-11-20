
import { useState } from "react";
import { createInquiry } from "../../api/inquiryAPI";

const InquiryWrite = ({ onSuccess, onCancel }) => {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim() || !content.trim()) {
            alert("문의 제목과 내용을 입력해 주세요.");
            return;
        }

        if (title.trim().length > 200) {
            alert("문의 제목은 200자 이내로 입력해 주세요.");
            return;
        }

        try {
            setSaving(true);

            await createInquiry(title.trim(), content.trim());

            alert("문의가 등록되었습니다.");
            onSuccess?.();
        } catch (error) {
            console.error("문의 등록 오류:", error);
            alert(
                error.response?.data?.message ||
                "문의 등록 중 오류가 발생했습니다."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="board-container">
            <div className="board-header">
                <h2 style={{ color: "#2FA83D", fontWeight: 700 }}>
                    관리자 문의 작성
                </h2>
            </div>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "16px" }}>
                    <label htmlFor="inquiry-title">제목</label>
                    <input
                        id="inquiry-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={200}
                        placeholder="문의 제목을 입력해 주세요."
                        required
                        style={{
                            width: "100%",
                            padding: "12px",
                            marginTop: "8px",
                            boxSizing: "border-box"
                        }}
                    />
                </div>

                <div style={{ marginBottom: "20px" }}>
                    <label htmlFor="inquiry-content">문의 내용</label>
                    <textarea
                        id="inquiry-content"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="문의 내용을 입력해 주세요."
                        rows={10}
                        required
                        style={{
                            width: "100%",
                            padding: "12px",
                            marginTop: "8px",
                            boxSizing: "border-box",
                            resize: "vertical"
                        }}
                    />
                </div>

                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={saving}
                        style={{
                            padding: "11px 24px",
                            border: "1px solid #D9E3D9",
                            borderRadius: "8px",
                            backgroundColor: "#F5F7F5",
                            color: "#555",
                            fontSize: "14px",
                            fontWeight: 600,
                            cursor: saving ? "not-allowed" : "pointer"
                        }}
                    >
                        취소
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        style={{
                            padding: "11px 24px",
                            border: "1px solid #2FA83D",
                            borderRadius: "8px",
                            backgroundColor: saving ? "#A5D6A7" : "#2FA83D",
                            color: "#FFFFFF",
                            fontSize: "14px",
                            fontWeight: 600,
                            cursor: saving ? "not-allowed" : "pointer"
                        }}
                    >
                        {saving ? "등록 중..." : "문의 등록"}
                    </button>

                </div>
            </form>
        </section>
    );
};

export default InquiryWrite;

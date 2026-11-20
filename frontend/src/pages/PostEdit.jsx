
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { boardDetail, boardUpdate } from "../api/boardAPI";
import { myInfo } from "../api/authAPI";
import MDEditor from "@uiw/react-md-editor";
import "../css/BoardWrite.css";

const PostEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    // 에러 내용, 관련 코드, 시도해본 해결 방법
    const [errorContent, setErrorContent] = useState("");
    const [relatedContent, setRelatedContent] = useState("");
    const [triedContent, setTriedContent] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    // 질문 내용을 하나로 합치는 함수
    const makeQuestionContent = () => {
        return [
            `[에러 내용]\n${errorContent.trim()}`,
            `[관련 코드]\n${relatedContent.trim()}`,
            `[시도해본 해결 방법]\n${triedContent.trim()}`
        ].join("\n\n");
    };

    // 기존 게시글 내용을 3개 영역으로 분리
    const parseQuestionContent = (content = "") => {
        const match = content.match(
            /^\[에러 내용\]\r?\n([\s\S]*?)\r?\n\r?\n\[관련 코드\]\r?\n([\s\S]*?)\r?\n\r?\n\[시도해본 해결 방법\]\r?\n([\s\S]*)$/
        );

        if (!match) {
            return {
                error: content,
                related: "",
                tried: ""
            };
        }

        return {
            error: match[1],
            related: match[2],
            tried: match[3]
        };
    };

    // 기존 게시글 정보 불러오기
    useEffect(() => {
        const loadPost = async () => {
            try {
                setLoading(true);
                setError("");

                const [detailResponse, userResponse] = await Promise.all([
                    boardDetail(id),
                    myInfo()
                ]);

                const question = detailResponse.data?.question;
                const currentUserId = userResponse.data?.data?.id;

                if (!question) {
                    setError("게시글을 찾을 수 없습니다.");
                    return;
                }

                // 작성자만 수정 가능
                if (
                    currentUserId == null ||
                    question.user_id == null ||
                    Number(currentUserId) !== Number(question.user_id)
                ) {
                    setError("본인이 작성한 게시글만 수정할 수 있습니다.");
                    return;
                }

                setTitle(question.title ?? "");

                const parsed = parseQuestionContent(question.content ?? "");
                // 질문 내용을 하나로 합치는 함수
                const makeQuestionContent = () => {
                    return [
                        `[에러 내용]\n${errorContent.trim()}`,
                        `[관련 코드]\n${relatedContent.trim()}`,
                        `[시도해본 해결 방법]\n${triedContent.trim()}`
                    ].join("\n\n");
                };

                setErrorContent(parsed.error);
                setRelatedContent(parsed.related);
                setTriedContent(parsed.tried);

            } catch (err) {
                console.error("게시글 수정 페이지 조회 오류:", err);
                setError("게시글 정보를 불러오지 못했습니다.");
            } finally {
                setLoading(false);
            }
        };

        loadPost();
    }, [id]);

    // 게시글 수정 저장
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !title.trim() ||
            !errorContent.trim() ||
            !relatedContent.trim() ||
            !triedContent.trim()
        ) {
            alert("제목과 내용을 모두 입력해 주세요.");
            return;
        }

        if (title.length > 200) {
            alert("제목은 200자 이하로 입력해 주세요.");
            return;
        }

        if (saving) return;

        try {
            setSaving(true);

            await boardUpdate(id, {
                title: title.trim(),
                content: makeQuestionContent()
            });

            alert("게시글이 수정되었습니다.");
            navigate(`/questions/${id}`);

        } catch (err) {
            console.error("게시글 수정 오류:", err);
            alert(
                err.response?.data?.message ||
                "게시글 수정에 실패했습니다."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div>게시글 정보를 불러오는 중입니다.</div>;
    }

    if (error) {
        return (
            <div className="post-edit-container">
                <p>{error}</p>
                <button onClick={() => navigate(-1)}>
                    돌아가기
                </button>
            </div>
        );
    }


    return (
        <div className="board-create-page">
            <div className="board-create-container">

                <h2 className="board-create-title">
                    게시글 수정
                </h2>

                <form
                    className="board-create-form"
                    onSubmit={handleSubmit}
                >
                    {/* 제목 */}
                    <div className="board-create-field">
                        <label htmlFor="post-edit-title">제목</label>
                        <input
                            id="post-edit-title"
                            type="text"
                            value={title}
                            maxLength={200}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    {/* 에러 내용 */}
                    <div className="board-create-field">
                        <label>에러 내용</label>
                        <div data-color-mode="light">
                            <MDEditor
                                value={errorContent}
                                onChange={(value) =>
                                    setErrorContent(value ?? "")
                                }
                                height={300}
                                preview="edit"
                                visibleDragbar={false}
                            />
                        </div>
                    </div>

                    {/* 관련 코드 */}
                    <div className="board-create-field">
                        <label>관련 코드</label>
                        <div data-color-mode="light">
                            <MDEditor
                                value={relatedContent}
                                onChange={(value) =>
                                    setRelatedContent(value ?? "")
                                }
                                height={350}
                                preview="edit"
                                visibleDragbar={false}
                            />
                        </div>
                    </div>

                    {/* 시도해본 해결 방법 */}
                    <div className="board-create-field">
                        <label>시도해본 해결 방법</label>
                        <div data-color-mode="light">
                            <MDEditor
                                value={triedContent}
                                onChange={(value) =>
                                    setTriedContent(value ?? "")
                                }
                                height={300}
                                preview="edit"
                                visibleDragbar={false}
                            />
                        </div>
                    </div>

                    {/* 하단 버튼 */}
                    <div className="board-create-buttons">
                        <button
                            type="button"
                            className="board-create-cancel"
                            onClick={() => navigate(`/questions/${id}`)}
                            disabled={saving}
                        >
                            취소
                        </button>

                        <button
                            type="submit"
                            className="board-create-submit"
                            disabled={saving}
                        >
                            {saving ? "저장 중..." : "수정 완료"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );

};

export default PostEdit;

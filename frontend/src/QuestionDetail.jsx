import React, { useState, useEffect, useRef } from "react";
import { useOutletContext, useNavigate, useParams } from "react-router-dom";
import MDEditor from "@uiw/react-md-editor";


import {
    boardDetail,
    boardViewIncrease,
    boardDelete
} from "./api/boardAPI";

import { myInfo } from "./api/authAPI";

import "./css/QuestionDetail.css";
import "./css/Mypage.css";
import {
    answerCreate,
    answerUpdate,
    answerDelete
} from "./api/answerAPI";

import AnswerLike from "./UserLike";
import AnswerAdopted from "./components/AnswerAdopted";

const QuestionDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userInfo } = useOutletContext();
    const viewRequestRef = useRef({
        id: null,
        promise: null
    });

    const [question, setQuestion] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [answerError, setAnswerError] = useState(false);

    // 현재 로그인한 회원 ID
    const [currentUserId, setCurrentUserId] = useState(null);

    // 답변 작성 여부
    const [newAnswer, setNewAnswer] = useState(false);

    // 답변 작성 내용
    const [answer, setAnswer] = useState("");

    // 게시글 답변 목록
    const [answers, setAnswers] = useState([]);

    // 현재 수정 중인 답변 ID
    const [editingAnswerId, setEditingAnswerId] = useState(null);

    // 수정할 답변 내용
    const [editContent, setEditContent] = useState("");

    // 좋아요 및 좋아요 취소 처리
    // 최신 dev의 좋아요 상태 변경 기능 유지
    const handleLikeSuccess = (answerId, isLiked, newLikeCount) => {
        setAnswers((prevAnswers) =>
            prevAnswers.map((answerItem) =>
                answerItem.id === answerId
                    ? {
                        ...answerItem,
                        isLiked: isLiked,
                        likeCount:
                            typeof newLikeCount === "number"
                                ? newLikeCount
                                : isLiked
                                    ? (answerItem.likeCount || 0) + 1
                                    : Math.max(
                                        0,
                                        (answerItem.likeCount || 0) - 1
                                    )
                    }
                    : answerItem
            )
        );
    };

    // 게시글 상세 조회
    const getQuestionDetail = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await boardDetail(id);

            console.log("게시글 상세 조회 결과:", res);

            setQuestion(res.data.question);
            setAnswers(res.data.answers ?? []);

            console.log("답변 목록:", res.data.answers);

        } catch (error) {
            console.error(error);
            setError("게시글을 불러오지 못했습니다.");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const loadQuestion = async () => {
            try {
                setLoading(true);
                setError("");

                let viewPromise;

                // 현재 게시글에 대한 조회수 증가 요청이 없다면 새로 실행
                if (viewRequestRef.current.id !== id) {
                    viewPromise = boardViewIncrease(id);

                    viewRequestRef.current = {
                        id,
                        promise: viewPromise
                    };
                } else {
                    // 이미 진행 중인 요청이 있다면 재사용
                    viewPromise = viewRequestRef.current.promise;
                }

                // 조회수 증가가 완료될 때까지 대기
                await viewPromise;

                // 게시글 상세 정보 조회
                const res = await boardDetail(id);

                if (!isMounted) return;

                setQuestion(res.data.question);
                setAnswers(res.data.answers ?? []);

            } catch (error) {
                if (!isMounted) return;

                console.error("게시글 조회 오류:", error);
                setError("게시글을 불러오지 못했습니다.");

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadQuestion();

        return () => {
            isMounted = false;
        };
    }, [id]);

    // 로그인한 회원 정보 조회
    useEffect(() => {
        const getCurrentUser = async () => {
            try {
                const res = await myInfo();

                const userId = res.data?.data?.id;

                setCurrentUserId(userId ?? null);

            } catch (error) {
                console.error("회원 정보 조회 실패:", error);
                setCurrentUserId(null);
            }
        };

        getCurrentUser();
    }, []);

    // 게시글 작성자 확인
    const isQuestionAuthor =
        currentUserId != null &&
        question?.user_id != null &&
        String(currentUserId) === String(question.user_id);

    // 게시글 수정 페이지로 이동
    const editQuestion = () => {
        navigate(`/questions/${id}/edit`);
    };

    // 게시글 삭제
    const removeQuestion = async () => {
        const confirmed = window.confirm(
            "게시글을 삭제하시겠습니까?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await boardDelete(id);

            alert("게시글이 삭제되었습니다.");
            navigate("/");

        } catch (error) {
            console.error("게시글 삭제 실패:", error);

            alert(
                error.response?.data?.message ||
                "게시글 삭제에 실패했습니다."
            );
        }
    };

    // 답변 작성
    const save = async () => {
        try {

            if (!answer) {
                setAnswerError(true);
                return;
            }
            setAnswerError(false);
            const res = await answerCreate(id, answer);

            console.log(res);

            await getQuestionDetail();
            setNewAnswer(false);
            setAnswer("");

        } catch (e) {
            console.log(e);
        }
    };

    // 답변 수정 시작
    const editStart = (answerItem) => {
        setNewAnswer(false);
        setAnswer("");
        setAnswerError(false);
        setEditingAnswerId(answerItem.id);
        setEditContent(answerItem.content);
    };

    // 답변 수정 취소
    const editCancel = () => {
        setEditingAnswerId(null);
        setEditContent("");
    };

    // 답변 수정 저장
    const editSave = async (answerId) => {
        try {
            if (!editContent.trim()) {
                alert("답변 내용을 입력해 주세요.");
                return;
            }

            await answerUpdate(id, answerId, editContent);

            alert("답변을 수정했습니다.");

            setEditingAnswerId(null);
            setEditContent("");

            await getQuestionDetail();

        } catch (e) {
            console.log(e);

            alert(
                e.response?.data?.message ||
                "답변 수정에 실패했습니다."
            );
        }
    };

    // 답변 삭제
    const removeAnswer = async (answerId) => {
        const confirmed = window.confirm(
            "답변을 삭제하시겠습니까?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await answerDelete(id, answerId);

            alert("답변을 삭제했습니다.");

            await getQuestionDetail();

        } catch (e) {
            console.log(e);

            alert(
                e.response?.data?.message ||
                "답변 삭제에 실패했습니다."
            );
        }
    };

    // 로딩 상태
    if (loading) {
        return <div>게시글을 불러오는 중입니다.</div>;
    }

    // 오류 상태
    if (error) {
        return <div>{error}</div>;
    }

    // 게시글 없음
    if (!question) {
        return <div>게시글을 찾을 수 없습니다.</div>;
    }

    // 채택된 답변을 가장 위로 정렬
    const sortedAnswers = [...answers].sort((a, b) => {
        return Number(b.is_accepted) - Number(a.is_accepted);
    });

    return (
        <div className="mypage-container">
            {/* <aside className="mypage-sidebar">
                <div className="sidebar-menu">
                    <button onClick={() => navigate("/")}>
                        게시판
                    </button>

                    <button onClick={() => navigate("/", {
                        state: { menu: "faq" }
                    })}>
                        FAQ 게시판
                    </button>

                    <button onClick={() => navigate("/", {
                        state: { menu: "question" }
                    })}>
                        관리자 문의
                    </button>
                </div>
            </aside> */}

            {/* 기존 게시글 상세 내용 */}
            <main className="mypage-content">
                <section className="question-detail-container">

                    {/* 게시글 정보 */}
                    <div className="question-detail-info">
                        <div className="question-detail-author">

                            <span className="question-detail-nickname">
                                {question.author?.nickname ??
                                    question.nickname ??
                                    question.user_id}
                            </span>

                            <span className="question-detail-date">
                                {question.created_at
                                    ? new Date(
                                        question.created_at
                                    ).toLocaleDateString("ko-KR")
                                    : "-"}
                            </span>

                        </div>

                        <div className="question-detail-views">
                            조회수 {question.view_count ?? 0}
                        </div>
                    </div>

                    {/* 게시글 제목 */}
                    <div className="question-detail-title">
                        {question.title}
                    </div>

                    {/* 게시글 내용 */}
                    <div className="question-detail-content" data-color-mode="light">
                        <MDEditor.Markdown source={question.content} />
                    </div>


                    {/* 게시글 작성자 전용 수정/삭제 버튼 */}
                    <div className="post-action-buttons">
                        {isQuestionAuthor && Number(question.is_solved) !== 1 && (
                            <button
                                type="button"
                                onClick={editQuestion}
                            >
                                수정
                            </button>
                        )}

                        {(isQuestionAuthor || userInfo) &&
                            Number(question.is_solved) !== 1 && (
                                <button
                                    type="button"
                                    onClick={removeQuestion}
                                >
                                    삭제
                                </button>
                            )}
                    </div>

                    {/* 답변 영역 */}
                    <div className="question-answer-section">

                        <div className="answer-header">
                            <h3>답변</h3>

                            {(!newAnswer || !userInfo) && editingAnswerId === null &&(
                                <button
                                    className="answer-create-btn"
                                    onClick={() => setNewAnswer(true)}
                                >
                                    답변 생성
                                </button>
                            )}
                        </div>

                        {/* 답변 작성 */}
                        {newAnswer && (
                            <div className="answer-write">

                                <textarea
                                    value={answer}
                                    placeholder="댓글을 작성해주세요.."
                                    onChange={(e) => {
                                        setAnswer(e.target.value),
                                            setAnswerError(false)
                                    }}
                                />
                                {answerError && (
                                    <p style={{
                                        color: "red",
                                        fontSize: "13px",
                                        marginTop: "5px",
                                        marginBottom: "10px"
                                    }}>
                                        답변 내용을 입력해주세요.
                                    </p>
                                )}

                                <div className="answer-buttons">
                                    <button
                                        className="answer-save-btn"
                                        onClick={save}
                                    >
                                        저장
                                    </button>

                                    <button
                                        className="answer-cancel-btn"
                                        onClick={() => {
                                            setNewAnswer(false);
                                            setAnswerError(false);
                                            setAnswer("");
                                        }
                                        }
                                    >
                                        취소
                                    </button>
                                </div>


                            </div>
                        )}

                        {/* 답변 목록 */}
                        {answers.length === 0 ? (
                            <div className="question-answer-empty">
                                아직 등록된 답변이 없습니다.
                            </div>
                        ) : (
                            sortedAnswers.map((answerItem) => (
                                <div
                                    className="question-answer-item"
                                    key={answerItem.id}
                                >

                                    {/* 답변 작성자 및 날짜 */}
                                    <div className="question-answer-author">

                                        {/* 작성자 + 글쓴이 + 채택 표시 */}
                                        <div className="question-answer-author-info">
                                            작성자:{" "}
                                            {answerItem.author?.nickname ?? answerItem.user_id}

                                            {answerItem.isQuestionAuthor === true && (
                                                <span className="question-author-badge">
                                                    글쓴이
                                                </span>
                                            )}

                                            {Number(answerItem.is_accepted) === 1 && (
                                                <span className="answer-adopted-badge">
                                                    {" "}채택된 답변
                                                </span>
                                            )}
                                        </div>

                                        {/* 작성 날짜 */}
                                        <span className="question-answer-date">
                                            {answerItem.created_at
                                                ? new Date(answerItem.created_at).toLocaleString("ko-KR", {
                                                    year: "numeric",
                                                    month: "2-digit",
                                                    day: "2-digit",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    hour12: false
                                                })
                                                : "-"}
                                        </span>

                                    </div>

                                    {/* 답변 수정 중 */}
                                    {editingAnswerId === answerItem.id ? (
                                        <div className="answer-write">

                                            <textarea
                                                value={editContent}
                                                onChange={(e) =>
                                                    setEditContent(
                                                        e.target.value
                                                    )
                                                }
                                            />

                                            <div className="answer-buttons">

                                                <button
                                                    className="answer-save-btn"
                                                    onClick={() =>
                                                        editSave(answerItem.id)
                                                    }
                                                >
                                                    수정 저장
                                                </button>

                                                <button
                                                    className="answer-cancel-btn"
                                                    onClick={editCancel}
                                                >
                                                    취소
                                                </button>

                                            </div>
                                        </div>
                                    ) : (
                                        <>

                                            {/* 답변 내용 */}
                                            <div className="question-answer-content">
                                                {answerItem.content}
                                            </div>


                                            {/* 답변 좋아요, 수정, 삭제 */}
                                            <div className="question-answer-buttons">

                                                <AnswerAdopted
                                                    questionId={id}
                                                    answerId={answerItem.id}
                                                    isOwner={
                                                        isQuestionAuthor &&
                                                        String(currentUserId) !== String(answerItem.user_id)
                                                    }
                                                    isSolved={Number(question.is_solved) === 1}
                                                    isAccepted={Number(answerItem.is_accepted) === 1}
                                                    onAdoptSuccess={getQuestionDetail}
                                                />

                                                <AnswerLike
                                                    questionId={id}
                                                    answerItem={answerItem}
                                                    onLikeSuccess={
                                                        handleLikeSuccess
                                                    }
                                                />

                                                {answerItem.isMyAnswer &&
                                                    Number(answerItem.is_accepted) !== 1 && !newAnswer
                                                        && editingAnswerId === null &&(
                                                        <>
                                                            <button
                                                                className="question-answer-edit"
                                                                onClick={() =>
                                                                    editStart(answerItem)
                                                                }
                                                            >
                                                                수정
                                                            </button>

                                                            <button
                                                                className="question-answer-delete"
                                                                onClick={() =>
                                                                    removeAnswer(answerItem.id)
                                                                }
                                                            >
                                                                삭제
                                                            </button>
                                                        </>
                                                    )}

                                            </div>
                                        </>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
};

export default QuestionDetail;
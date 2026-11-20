import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { boardCreate } from "./api/boardAPI";
import "./css/BoardWrite.css";

import MDEditor, {commands} from "@uiw/react-md-editor";

import { getCategories } from "./api/categoryAPI";


const makeCodeBlock = (lang, label) => ({
    name: `codeBlock-${lang}`,
    keyCommand: `codeBlock-${lang}`,
    buttonProps: { "aria-label": `${label} 코드블럭`, title: `${label} 코드블럭` },
    icon: <span style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>,
    execute: (state, api) => {
        const selected = state.selectedText || "";
        const text = "```" + lang + "\n" + selected + "\n```";
        api.replaceSelection(text);


        if (!selected) {
            const pos = state.selection.start + ("```" + lang + "\n").length;
            api.setSelectionRange({ start: pos, end: pos });
        }
    },
});

const languageGroup = commands.group(
    [
        makeCodeBlock("javascript", "JS"),
        makeCodeBlock("java", "Java"),
        makeCodeBlock("python", "Python"),
        makeCodeBlock("sql", "SQL"),
        makeCodeBlock("html", "HTML"),
        makeCodeBlock("css", "CSS"),
    ],
    {
        name: "codeBlockLang",
        groupName: "codeBlockLang",
        buttonProps: { "aria-label": "코드블럭 언어 선택", title: "코드블럭 (언어 선택)" },
        icon: <span style={{ fontSize: 12, fontWeight: 600 }}>{"{ } ▾"}</span>,
    }
);

const editorCommands = [
    commands.bold,
    commands.italic,
    commands.divider,
    languageGroup,
    commands.divider,
    commands.unorderedListCommand,
    commands.orderedListCommand,
];


const BoardWrite = () => {
    //제목
    const [title, setTitle] = useState("");

    //에러 내용, 관련 코드, 시도해본 해결 방법
    const [errorContent, setErrorContent] = useState("");
    const [relatedContent, setRelatedContent] = useState("");
    const [triedContent, setTriedContent] = useState("");

    // 유사 FAQ 검색 결과
    const [faqList, setFaqList] = useState([]);

    // FAQ 검색 중인지 여부
    const [faqLoading, setFaqLoading] = useState(false);

    // FAQ 검색 완료 여부
    const [faqSearched, setFaqSearched] = useState(false);

    // FAQ 검색 오류
    const [faqError, setFaqError] = useState("");

    //카테고리 선택 관련 상태
    const [categoryOpen, setCategoryOpen] = useState(false);
    // 첫 번째 카테고리 선택
    const [selectedMain, setSelectedMain] = useState("프론트엔드");
    // 두 번째 카테고리 선택
    const [selectedSub, setSelectedSub] = useState("");
    const [category, setCategory] = useState("");
    const [shownCategory, setShownCategory] = useState("");


    // 카테고리 조회
    const fetchCategories = async () => {
        try {
            const data = await getCategories();
            console.log(data);
            setCategory(data);

        } catch (error) {
            console.error("카테고리 조회 실패", error);
        }
    }

    // 카테고리 분류한 정보 DB에 보내기
    const handleCategoryChange = (selectedMain, selectedSub) => {
        categorySender(selectedMain, selectedSub);
    };

    const navigate = useNavigate();

    // 질문 내용을 하나로 합치는 함수
    const makeQuestionContent = () => {
        return [
            `[에러 내용]\n${errorContent.trim()}`,
            `[관련 코드]\n${relatedContent.trim()}`,
            `[시도해본 해결 방법]\n${triedContent.trim()}`
        ].join("\n\n");
    };


    useEffect(() => {
        fetchCategories();
    }, [selectedSub]);
    // 입력한 질문과 비슷한 FAQ 검색
    useEffect(() => {
        // 질문 내용이 하나도 없으면 검색하지 않음

        const hasContent =
            title.trim() ||
            errorContent.trim() ||
            relatedContent.trim() ||
            triedContent.trim();

        if (!hasContent) {
            setFaqList([]);
            setFaqLoading(false);
            setFaqSearched(false);
            setFaqError("");
            return;
        }

        // 이전 검색 요청 취소를 위한 객체
        const controller = new AbortController();

        // 입력이 멈춘 뒤 0.7초 후 검색
        const timer = setTimeout(async () => {
            try {
                setFaqLoading(true);
                setFaqError("");
                setFaqSearched(false);

                const response = await fetch(
                    "http://localhost:3000/api/faq/similar",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        credentials: "include",
                        signal: controller.signal,
                        body: JSON.stringify({
                            title,
                            content: makeQuestionContent(),
                            category
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error("FAQ 검색 요청에 실패했습니다.");
                }

                const result = await response.json();

                setFaqList(result.data ?? []);
                setFaqSearched(true);

            } catch (error) {
                // 이전 검색이 취소된 경우는 오류로 처리하지 않음
                if (error.name !== "AbortError") {
                    console.error("FAQ 검색 오류:", error);
                    setFaqError("유사 FAQ를 불러오지 못했습니다.");
                }

            } finally {
                if (!controller.signal.aborted) {
                    setFaqLoading(false);
                }
            }
        }, 700);

        // 입력이 바뀌면 이전 타이머와 요청 취소
        return () => {
            clearTimeout(timer);
            controller.abort();
        };

    }, [title, errorContent, relatedContent, triedContent, category]);

    const save = async () => {
        if (
            !title.trim() ||
            !errorContent.trim() ||
            !relatedContent.trim() ||
            !triedContent.trim() ||
            !selectedSub
        ) {
            alert("모든 항목을 입력해주세요.");
            return;
        }

        const content = makeQuestionContent();

        try {
            const res = await boardCreate({
                title,
                content,
                selectedSub
            });

            console.log("게시글 등록 결과:", res);

            alert("게시글이 작성되었습니다.");
            navigate("/");

        } catch (error) {
            console.error("게시글 등록 오류:", error);
            alert("게시글 작성에 실패했습니다.");
        }
    };


    return (
        <div className="board-create-page">
            <div className="board-create-container">

                <h2 className="board-create-title">
                    게시글 작성
                </h2>

                <div className="board-create-form">

                    <div className="board-create-field">
                        <label>제목</label>
                        <input
                            type="text"
                            placeholder="제목"
                            value={title}
                            onChange={(e) => {
                                setTitle(e.target.value);
                            }}
                        />
                    </div>

                    <div className="category-field">
                        <label>기술 선택</label> 

                        <button
                            type="button"
                            className="category-trigger"
                            onClick={() => setCategoryOpen(!categoryOpen)}
                        >
                            {shownCategory || "카테고리를 선택하세요"}
                            <span>⌄</span>
                        </button>

                        {categoryOpen && (
                            <div className="category-dropdown">
                                <div className="category-columns">
                                    <div className="category-main">

                                        {Object.keys(category).map((item) => (
                                            <button
                                                type="button"
                                                key={item}
                                                className={
                                                    selectedMain === item
                                                        ? "category-item active"
                                                        : "category-item"
                                                }
                                                onClick={() => {
                                                    setSelectedMain(item);
                                                    setSelectedSub("");
                                                }}
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="category-sub">
                                        {(category[selectedMain] ?? []).map((item) => (
                                            <button
                                                type="button"
                                                key={item}
                                                className={
                                                    selectedSub === item
                                                        ? "category-item active"
                                                        : "category-item"
                                                }
                                                onClick={() => setSelectedSub(item)}
                                            >
                                                {item}
                                                {selectedSub === item && " ✓"}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="category-footer">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedMain("");
                                            setSelectedSub("");
                                            setCategory("");
                                        }}
                                    >
                                        초기화
                                    </button>

                                    <button
                                        type="button"
                                        className="category-apply"
                                        disabled={!selectedSub}
                                        onClick={() => {
                                            setShownCategory(
                                                `${selectedMain} > ${selectedSub}`
                                            );
                                            setCategoryOpen(false);
                                        }}
                                    >
                                        적용하기
                                    </button>
                                </div>
                            </div>
                        )}
                    </div> 


                    <div className="board-create-field">
                        <label>에러 내용</label>

                        <div data-color-mode="light">
                            <MDEditor
                            
                                value={errorContent}
                                onChange={(value) => {
                                    setErrorContent(value ?? "");
                                }}
                                height={300}
                                preview="edit"
                                visibleDragbar={false}
                                commands={editorCommands}

                            />
                        </div>
                    </div>

                    <div className="board-create-field">
                        <label>관련 코드</label>

                        <div data-color-mode="light">
                            <MDEditor
                                value={relatedContent}
                                onChange={(value) => {
                                    setRelatedContent(value ?? "");
                                }}
                                height={350}
                                preview="edit"
                                visibleDragbar={false}
                                commands={editorCommands}

                            />
                        </div>
                    </div>

                    <div className="board-create-field">
                        <label>시도해본 해결 방법</label>

                        <div data-color-mode="light">
                            <MDEditor
                                value={triedContent}
                                onChange={(value) => {
                                    setTriedContent(value ?? "");
                                }}
                                height={300}
                                preview="edit"
                                visibleDragbar={false}
                                commands={editorCommands}
                            />
                        </div>
                    </div>

                    {/* 유사 FAQ 추천 영역
                    <div className="similar-faq-section">

                        <h3>비슷한 FAQ를 찾았어요!</h3>

                        {faqLoading && (
                            <p>유사한 FAQ를 검색하고 있습니다...</p>
                        )}

                        {faqError && (
                            <p className="faq-error">{faqError}</p>
                        )}

                        {!faqLoading && faqSearched && faqList.length === 0 && (
                            <p>비슷한 FAQ가 없습니다.</p>
                        )}

                        {!faqLoading && faqList.length > 0 && (
                            <div className="similar-faq-list">
                                {faqList.map((faq) => (
                                    <div
                                        className="similar-faq-item"
                                        key={faq.id}
                                        onClick={() => navigate(`/faq/${faq.id}`)}
                                        style={{ cursor: "pointer" }}
                                    >
                                        <h4>{faq.title}</h4>
                                        <p>{faq.content}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                    </div> */}

                    <div className="board-create-buttons">
                        <button
                            className="board-create-cancel"
                            onClick={() => navigate("/")}
                        >
                            취소
                        </button>

                        <button
                            className="board-create-submit"
                            onClick={save}
                        >
                            저장
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default BoardWrite;
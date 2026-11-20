import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { boardList, category } from "../../api/boardAPI";
import "../../css/BoardList.css";
import { searchQuestions } from "../../api/searchAPI";
import { getCategories } from "../../api/categoryAPI";
import CategoryFilter from "../../CategoryFilter";

const BoardList = ({ userInfo }) => {
  // const startPage = Math.floor((page - 1) / 10) * 10 + 1;
  // const endPage = Math.min(startPage + 9, totalPage);
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  // 카테고리 관련 state 추가
  const [categories, setCategories] = useState({});
  // 선택된 상위 카테고리 이름
  const [parent, setParent] = useState("");
  //선택된 하위 카테고리 ID
  const [categoryId, setCategoryId] = useState("");
  // 필터링된 질문 목록
  const [filteredQuestions, setFilteredQuestions] = useState([]);

  useEffect(() => {
    //전체 조회
    boardListGet(1);
    fetchCategories();
  }, []);

  const boardListGet = async (page) => {
    try {
      const res = await boardList(page, 5);
      console.log(res.data);
      setQuestions(res.data);
      console.log(res.pagination.totalPage);
      setTotalPage(res.pagination.totalPage);
    } catch (error) {
      console.log(error);
    }
  };

  // 카테고리 조회
  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error("카테고리 조회 실패", error);
    }
  };

  const handleParentChange = async (value) => {
    // parent카테고리가 전체조회일 경우
    // boardListGet 전체 조회 호출
    if (value == "") {
      setCategoryId("");
      setSearchKeyword("");
      setKeyword("");
      setPage(1);
      await boardListGet(1);
    }
    setParent(value);
    setCategoryId("");
    setSearchKeyword("");
    setKeyword("");
  };

  // 하위 카테고리 선택
  const handleCategoryChange = async (value, page) => {
    try {
      setCategoryId(value);
      setSearchKeyword("");
      setKeyword("");
      const res = await category(value, page, 5);
      setQuestions(res.data);
      setTotalPage(res.pagination.totalPage);
    } catch (error) {
      console.error("하위 카테고리 선택 실패", error);
    }
  };

  const search = async () => {
    setParent("");
    setCategoryId("");
    if (!keyword.trim()) {
      setSearchKeyword("");
      setPage(1);
      await boardListGet(1);
      return;
    }
    try {
      const res = await searchQuestions(keyword.trim(), 1, 5);
      setQuestions(res.data);
      setTotalPage(res.pagination.totalPage);
      setSearchKeyword(keyword.trim());
      setPage(1);
    } catch (e) {
      setQuestions([]);
      setTotalPage(0);
    }
  };
  const pageChange = async (num) => {
    try {
      let res;
      if (searchKeyword) {
        res = await searchQuestions(searchKeyword, num, 5);
      } else {
        res = await boardList(num, 5);
      }
      setQuestions(res.data);
      setTotalPage(res.pagination.totalPage);
      setPage(num);
    } catch (e) {
      console.log(e);
    }
  };
  const startPage = Math.floor((page - 1) / 10) * 10 + 1;
  const endPage = Math.min(startPage + 9, totalPage);

  return (
    <section className="board-container">
      <div className="board-header">
        <h2>Q&A 게시판</h2>
        <div className="board-title-group">
          <CategoryFilter
            categories={categories}
            parent={parent}
            categoryId={categoryId}
            onParentChange={handleParentChange}
            onCategoryChange={handleCategoryChange}
            page={page}
            setCategory={setCategoryId}
          />
        </div>
        <div className="board-search">
          <input
            type="text"
            placeholder="제목 또는 내용 검색"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                search();
              }
            }}
          />
          <button onClick={search}>검색</button>
        </div>
        {!userInfo && (
          <button
            className="board-write-btn"
            onClick={() => navigate("/questions/new")}
          >
            글쓰기
          </button>
        )}
      </div>

      {/* 게시글 표 */}
      <div className="board-table-wrapper">
        <table className="board-table">
          <thead>
            <tr>
              <th>번호</th>
              <th>제목</th>
              <th>작성자</th>
              <th>작성일</th>
              <th>해결여부</th>
              <th>조회수</th>
            </tr>
          </thead>

          <tbody>
            {questions.map((question, index) => (
              <tr key={question.id}>
                <td>{(page - 1) * 5 + index + 1}</td>

                <td className="board-title">
                  <Link to={`/questions/${question.id}`}>{question.title}</Link>
                  <span className="answer-count">
                    [{question.answer_count ?? 0}]
                  </span>
                </td>

                <td>
                  {question.author?.nickname ??
                    question.nickname ??
                    question.user_id}
                </td>

                <td>
                  {question.created_at
                    ? new Date(question.created_at).toLocaleDateString("ko-KR")
                    : "-"}
                </td>
                <td>{question.is_accepted ? "⭕" : "❌"}</td>

                <td>{question.view_count ?? 0}</td>
              </tr>
            ))}
            {questions.length === 0 && (
              <tr>
                <td colSpan="5" className="board-empty">
                  게시글이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        {/* 이전 페이지 */}
        <button disabled={page === 1} onClick={() => pageChange(page - 1)}>
          &lt;
        </button>

        {/* 10개씩 페이지 번호 표시 */}
        {Array.from(
          { length: Math.max(0, endPage - startPage + 1) },
          (_, i) => startPage + i,
        ).map((num) => (
          <button
            key={num}
            onClick={() => pageChange(num)}
            className={page === num ? "active" : ""}
          >
            {num}
          </button>
        ))}

        {/* 다음 페이지 */}
        <button
          disabled={page === totalPage || totalPage === 0}
          onClick={() => pageChange(page + 1)}
        >
          &gt;
        </button>
      </div>
      {/* <div className="pagination">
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
      </div> */}
    </section>
  );
};

export default BoardList;

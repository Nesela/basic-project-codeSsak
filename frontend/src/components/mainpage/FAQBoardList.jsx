// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "../../css/FAQBoardList.css";

// const FAQBoardList = () => {
//     const navigate = useNavigate();

//     const faqList = [
//         { id: 3, title: "React에서 useState는 어떻게 사용하나요?" },
//         { id: 2, title: "Express에서 라우터는 어떻게 사용하나요?" },
//         { id: 1, title: "MySQL 데이터베이스 연결 방법" }];

//     // 현재 페이지
//     const [page, setPage] = useState(1);

//     // 한 페이지에 표시할 FAQ 개수
//     const pageSize = 5;

//     // 전체 페이지 수
//     const totalPages = Math.ceil(faqList.length / pageSize);

//     // 현재 페이지의 FAQ 목록
//     const startIndex = (page - 1) * pageSize;
//     const currentFaqList = faqList.slice(
//         startIndex,
//         startIndex + pageSize
//     );

//     return (
//         <div className="faq-board-container">
//             <div className="faq-board-header">
//                 <h2>FAQ 게시판</h2>
//             </div>

//             <table className="faq-board-table">
//                 <thead>
//                     <tr>
//                         <th className="faq-number">번호</th>
//                         <th className="faq-title">제목</th>
//                     </tr>
//                 </thead>

//                 <tbody>
//                     {currentFaqList.length > 0 ? (
//                         currentFaqList.map((faq, index) => (
//                             <tr key={faq.id}>
//                                 <td>{startIndex + index + 1}</td>
//                                 <td className="faq-title-cell">
//                                     <span
//                                         onClick={() =>
//                                             navigate(`/faq/${faq.id}`)
//                                         }
//                                     >
//                                         {faq.title}
//                                     </span>
//                                 </td>
//                             </tr>
//                         ))
//                     ) : (
//                         <tr>
//                             <td colSpan="2" className="faq-empty">
//                                 등록된 FAQ가 없습니다.
//                             </td>
//                         </tr>
//                     )}
//                 </tbody>
//             </table>

//             {/* FAQ가 있을 때만 페이지 번호 표시 */}
//             {totalPages > 0 && (
//                 <div className="pagination">
//                     {Array.from(
//                         { length: totalPages },
//                         (_, index) => index + 1
//                     ).map((num) => (
//                         <button
//                             key={num}
//                             className={page === num ? "active" : ""}
//                             onClick={() => setPage(num)}
//                         >
//                             {num}
//                         </button>
//                     ))}
//                 </div>
//             )}
//         </div>
//     );
// };

// export default FAQBoardList;



import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../service/app";
import "../../css/FAQBoardList.css";

const FAQBoardList = () => {
    const navigate = useNavigate();

    const [faqList, setFaqList] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // 한 페이지에 표시할 FAQ 개수
    const pageSize = 5;

    // 백엔드에서 FAQ 전체 조회
    useEffect(() => {
        const getFaqList = async () => {
            try {
                setLoading(true);

                const response = await API.get("/faq");

                setFaqList(response.data.data || []);
            } catch (error) {
                console.error("FAQ 목록 조회 실패:", error);
                setError("FAQ 목록을 불러오지 못했습니다.");
            } finally {
                setLoading(false);
            }
        };

        getFaqList();
    }, []);

    // 페이지 계산
    const totalPages = Math.ceil(faqList.length / pageSize);
    const startIndex = (page - 1) * pageSize;

    const currentFaqList = faqList.slice(
        startIndex,
        startIndex + pageSize
    );

    return (
        <div className="faq-board-container">
            <div className="faq-board-header">
                <h2>FAQ 게시판</h2>
            </div>

            <table className="faq-board-table">
                <thead>
                    <tr>
                        <th className="faq-number">번호</th>
                        <th className="faq-title">제목</th>
                    </tr>
                </thead>

                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan="2" className="faq-empty">
                                FAQ를 불러오는 중입니다.
                            </td>
                        </tr>
                    ) : error ? (
                        <tr>
                            <td colSpan="2" className="faq-empty">
                                {error}
                            </td>
                        </tr>
                    ) : currentFaqList.length > 0 ? (
                        currentFaqList.map((faq, index) => (
                            <tr key={faq.id}>
                                <td>{startIndex + index + 1}</td>

                                <td className="faq-title-cell">
                                    <span
                                        onClick={() =>
                                            navigate(`/faq/${faq.id}`)
                                        }
                                    >
                                        {faq.title}
                                    </span>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="2" className="faq-empty">
                                등록된 FAQ가 없습니다.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {totalPages > 0 && (
                <div className="pagination">
                    {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                    ).map((num) => (
                        <button
                            key={num}
                            className={page === num ? "active" : ""}
                            onClick={() => setPage(num)}
                        >
                            {num}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FAQBoardList;

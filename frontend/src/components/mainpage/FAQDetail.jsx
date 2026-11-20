// import { useParams, useNavigate } from "react-router-dom";
// import "../../css/Mypage.css";
// import "../../css/FAQDetail.css";

// const FAQDetail = () => {
//     const { id } = useParams();
//     const navigate = useNavigate();

//     // 백엔드 연결 전까지 사용할 임시 FAQ 데이터
//     const faqList = [
//         {
//             id: 1,
//             title: "React에서 useState는 어떻게 사용하나요?",
//             content: `useState는 React에서 컴포넌트의 상태를 관리할 때 사용하는 Hook입니다.

//             사용 방법은 다음과 같습니다.

//             const [count, setCount] = useState(0);

//             count는 현재 상태값이고,
//             setCount는 상태를 변경하는 함수입니다.

//             setCount(count + 1)을 실행하면 count 값이 1 증가합니다.`,
//             created_at: "2026-11-09"
//         },
//         {
//             id: 2,
//             title: "Express에서 라우터는 어떻게 사용하나요?",
//             content: `Express Router는 서버의 URL 경로와 기능을 분리해서 관리할 때 사용합니다.

//             const express = require("express");
//             const router = express.Router();

//             router.get("/questions", (req, res) => {
//                 res.send("질문 목록");
//             });

//             module.exports = router;

//             이렇게 라우터를 별도의 파일로 관리하면 코드를 정리하기 편리합니다.`,
//             created_at: "2026-11-09"
//         },
//         {
//             id: 3,
//             title: "MySQL 데이터베이스 연결 방법",
//             content: `MySQL 데이터베이스에 연결하려면 데이터베이스 접속 정보와 드라이버가 필요합니다.

//             Node.js에서는 mysql2 또는 Sequelize를 사용할 수 있습니다.

//             Sequelize를 사용하면 모델을 정의하고 데이터 조회 및 저장 작업을 편리하게 처리할 수 있습니다.`,
//             created_at: "2026-11-09"
//         }
//     ];

//     // URL의 FAQ 번호와 일치하는 데이터 찾기
//     const faq = faqList.find(
//         (item) => item.id === Number(id)
//     );

//     // 메뉴 이동 함수
//     const goToBoard = () => {
//         navigate("/");
//     };

//     const goToFAQ = () => {
//         navigate("/", { state: { menu: "faq" } });
//     };

//     const goToAdminAsk = () => {
//         navigate("/", { state: { menu: "question" } });
//     };

//     return (
//         <div className="mypage-container">

//             {/* 왼쪽 사이드바 */}
//             <aside className="mypage-sidebar">
//                 <div className="sidebar-menu">
//                     <button onClick={goToBoard}>
//                         게시판
//                     </button>

//                     <button onClick={goToFAQ}>
//                         FAQ 게시판
//                     </button>

//                     <button onClick={goToAdminAsk}>
//                         관리자 문의
//                     </button>
//                 </div>
//             </aside>

//             {/* 오른쪽 FAQ 상세 내용 */}
//             <main className="mypage-content">

//                 {!faq ? (
//                     <div className="faq-detail-container">
//                         <h2>FAQ를 찾을 수 없습니다.</h2>

//                         <button
//                             className="faq-back-btn"
//                             onClick={goToFAQ}
//                         >
//                             FAQ 목록으로 돌아가기
//                         </button>
//                     </div>
//                 ) : (
//                     <div className="faq-detail-container">

//                         <h2 className="faq-detail-title">
//                             {faq.title}
//                         </h2>

//                         <hr />

//                         <div className="faq-detail-content">
//                             {faq.content}
//                         </div>

//                         <div className="faq-detail-button">
//                             <button
//                                 className="faq-back-btn"
//                                 onClick={goToFAQ}
//                             >
//                                 목록으로
//                             </button>
//                         </div>

//                     </div>
//                 )}

//             </main>
//         </div>
//     );
// };

// export default FAQDetail;



import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../service/app";
import "../../css/Mypage.css";
import "../../css/FAQDetail.css";

const FAQDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [faq, setFaq] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // 백엔드에서 FAQ 상세 조회
    useEffect(() => {
        const getFaqDetail = async () => {
            try {
                setLoading(true);
                setFaq(null);
                setError("");

                const response = await API.get(`/faq/${id}`);

                setFaq(response.data.data);
            } catch (error) {
                console.error("FAQ 상세 조회 실패:", error);

                if (error.response?.status === 404) {
                    setError("FAQ를 찾을 수 없습니다.");
                } else {
                    setError("FAQ 내용을 불러오지 못했습니다.");
                }
            } finally {
                setLoading(false);
            }
        };

        getFaqDetail();
    }, [id]);

    // 메뉴 이동 함수
    const goToBoard = () => {
        navigate("/");
    };

    const goToFAQ = () => {
        navigate("/", { state: { menu: "faq" } });
    };

    const goToAdminAsk = () => {
        navigate("/", { state: { menu: "question" } });
    };

    return (
        <div className="mypage-container">

            {/* 왼쪽 사이드바 */}
            <aside className="mypage-sidebar">
                <div className="sidebar-menu">
                    <button onClick={goToBoard}>
                        게시판
                    </button>

                    <button onClick={goToFAQ}>
                        FAQ 게시판
                    </button>

                    <button onClick={goToAdminAsk}>
                        관리자 문의
                    </button>
                </div>
            </aside>

            {/* 오른쪽 FAQ 상세 내용 */}
            <main className="mypage-content">

                {loading ? (
                    <div className="faq-detail-container">
                        <h2>FAQ를 불러오는 중입니다.</h2>
                    </div>
                ) : error ? (
                    <div className="faq-detail-container">
                        <h2>{error}</h2>

                        <button
                            className="faq-back-btn"
                            onClick={goToFAQ}
                        >
                            FAQ 목록으로 돌아가기
                        </button>
                    </div>
                ) : faq ? (
                    <div className="faq-detail-container">

                        <h2 className="faq-detail-title">
                            {faq.title}
                        </h2>

                        <hr />

                        <div className="faq-detail-content">
                            {faq.content}
                        </div>

                        <div className="faq-detail-button">
                            <button
                                className="faq-back-btn"
                                onClick={goToFAQ}
                            >
                                목록으로
                            </button>
                        </div>

                    </div>
                ) : null}

            </main>
        </div>
    );
};

export default FAQDetail;

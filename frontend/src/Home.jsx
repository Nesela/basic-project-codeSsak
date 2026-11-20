import { useNavigate } from "react-router-dom";
import API from "./service/app";

const Home = () => {
    const navigate = useNavigate();

    // 로그아웃 처리 함수
    const handleLogout = async () => {
        try {
            // 백엔드에 로그아웃 요청
            await API.post("/auth/logout");

            // 로그아웃 성공 시 로그인 페이지로 이동
            navigate("/login");

        } catch (error) {
            console.error("로그아웃 실패:", error);
            alert("로그아웃에 실패했습니다.");
        }
    };

    return (
        <div>
            <h1>메인 화면</h1>

            <button onClick={handleLogout}>
                로그아웃
            </button>
        </div>
    );
};

export default Home;

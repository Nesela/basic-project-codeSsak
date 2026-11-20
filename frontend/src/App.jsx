import { useEffect, useState } from "react";
import FindUser from "./FindUser";
import BoardWrite from "./BoardWrite";
import FindUserResult from "./FindUserResult";
import ResetPassword from "./ResetPassword";
import SignupPage from "./pages/SignupPage";
import Login from "./Login";
import Header from "./components/Header";
import MainBar from "./MainBar";
import MyPage from "./Mypage";
import AdminAskDetail from "./components/mainpage/AdminAskDetail";
import { Route, Routes, Outlet, Navigate } from "react-router-dom";
import QuestionDetail from "./QuestionDetail";
import FAQDetail from "./components/mainpage/FAQDetail";
import PostEdit from "./pages/PostEdit";
import { isToken } from "./api/authAPI";

function MainLayout() {
  const [isLogin, setIsLogin] = useState(null);
  const [userInfo, setUserInfo] = useState(null); 

  useEffect(() => {
    const isTk = async () => {
      try {
        const res = await isToken();
        setUserInfo(res.is_admin);
        console.log("어드민 여부");
        console.log(res.is_admin);
        setIsLogin(true);
      } catch (err) {
        console.log("로그인 확인 실패");
        console.log("HTTP 상태:", err.response?.status);
        console.log("서버 응답:", err.response?.data);
        console.log("에러 메시지:", err.message);
        setIsLogin(false);
      }
    };

    isTk();
  }, []);
  if (isLogin === null) {
    return <div>로그인 확인 중...</div>;
  }

  if (isLogin === false) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Header />
      <Outlet context={{ userInfo }}/>
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/findUser" element={<FindUser />} />
      <Route path="/findUserResult" element={<FindUserResult />} />
      <Route path="/resetPassword" element={<ResetPassword />} />
      <Route path="/login" element={<Login />} />

      <Route element={<MainLayout />}>

        <Route path="/" element={<MainBar />} />

        <Route path="/questions/new" element={<BoardWrite />} />
        <Route path="/questions/:id" element={<QuestionDetail />} />
        <Route path="/faq/:id" element={<FAQDetail />} />
        <Route path="/ask/:id" element={<AdminAskDetail />} />
        {/* 게시글 수정 페이지 */}
        <Route path="/questions/:id/edit" element={<PostEdit />} />
        <Route path="/myPage" element={<MyPage />} />

      </Route>
    
    </Routes>
  );
}

export default App;

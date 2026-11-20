import { useLocation, useNavigate } from "react-router-dom";
import "./css/Mypage.css";
import { useState } from "react";
import MyInfo from "../src/components/mypage/MyInfo";
import MyQuestion from "../src/components/mypage/MyQuestion";
import MyAnswer from "../src/components/mypage/MyAnswer";
import ChangePassword from "../src/components/mypage/ChangePassword";
import FAQBoardList from "./components/mainpage/FAQBoardList";
import CheckModal from "./components/mypage/checkModal";
import LikeAnswer from "./components/mypage/LikeAnswer";
import { deleteUser } from "./api/authAPI";

const Mypage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [menu, setMenu] = useState(location.state?.menu ?? "info");
  const [modal, setModel] = useState(false);
  const [isAdmin, setIsAdmin] = useState(location.state?.userInfo?.is_admin);
  
  const userInfo = location.state?.userInfo;
  
  console.log(userInfo);
  const deleteAccount = async () => {
    try {
      const res = await deleteUser();
      console.log(res);
      navigate("/login");
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <div className="mypage-container">
      <aside className="mypage-sidebar">
        <div className="sidebar-menu">
          <button onClick={() => setMenu("info")}>내 정보</button>
          {!isAdmin ? (
          <>
          <button onClick={() => setMenu("question")}>내가 쓴 질문</button>
          <button onClick={() => setMenu("answer")}>내가 쓴 답변 </button>
          <button onClick={() => setMenu("like")}>좋아요 누른 댓글</button>
          <button onClick={() => setMenu("changePassword")}>
            비밀번호 변경
          </button>
          <button className="sidebar-delete" onClick={() => setModel(true)}>
          회원 탈퇴
          </button>
          </>
          ) : (
            <>
            <button onClick={() => setMenu("changePassword")}>
            비밀번호 변경
            </button>
            </>
          )}
        </div>
      </aside>

      <main className="mypage-content">
        {menu === "info" && <MyInfo user={userInfo} />}
        {menu === "question" && <MyQuestion />}
        {menu === "answer" && <MyAnswer />}
        {menu === "like" && <LikeAnswer />}
        {menu === "changePassword" && <ChangePassword setMenu={setMenu}/>}
        {/* {menu === "faq" && <FAQBoardList />} */}
      </main>

      {modal && (
        <CheckModal
          message="정말 회원 탈퇴하시겠습니까? 삭제된 정보는 복구할 수 없습니다."
          onConfirm={deleteAccount}
          onCancel={() => setModel(false)}
        />
      )}
    </div>
  );
};

export default Mypage;

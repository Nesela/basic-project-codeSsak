import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import "./css/Mypage.css";
import { useEffect, useState } from "react";
import BoardList from "./components/mainpage/BoardList";
import FAQBoardList from "./components/mainpage/FAQBoardList";
import InquiryWrite from "./components/mainpage/InquiryWrite";
import MyInquiryList from "./components/mainpage/MyInquiryList";
import MyInquiryDetail from "./components/mainpage/MyInquiryDetail";

import AdminAsk from "./components/mainpage/AdminAsk";

import AllUser from "./components/mainpage/AllUser";

const Mypage = () => {
  const location = useLocation();
  const { userInfo } = useOutletContext();
  console.log("userInfo 확인:", userInfo);
  const [menu, setMenu] = useState(
    location.state?.menu ?? "home"
  );
  //코드싹 눌렀을 때 menu가 home으로 되도록
  useEffect(() => {
    if (location.state?.menu) {
      setMenu(location.state.menu);
    }
    // location.key를 쓰는 이유
    // 같은 경로에 존재하면 구분지어야하는 키가 필요한데
    // 그게 locaion.key가 역할을 할수있음
  }, [location.key]);

  const [modal, setModel] = useState(false);

  return (
    <div className="mypage-container">
      <aside className="mypage-sidebar">
        <div className="sidebar-menu">
          <button onClick={() => setMenu("home")}>게시판</button>
          <button onClick={() => setMenu("faq")}>FAQ 게시판</button>
          <>
            {/* 관리자 / 비관리자 구분 */}
            {userInfo ? (
              <>
                <button onClick={() => setMenu("question")}>문의 확인</button>
                <button onClick={() => setMenu("allUser")}>유저 정보 확인</button>
              </>
            ) : (
              <>
                <button onClick={() => setMenu("inquiryWrite")}>
                  관리자 문의 작성
                </button>

                <button onClick={() => setMenu("myInquiries")}>
                  내 문의 현황
                </button>
              </>
            )}

          </>
        </div>
      </aside>

      <main className="mypage-content">
        {menu === "home" && <BoardList userInfo={userInfo} />}
        {menu === "faq" && <FAQBoardList />}
        {menu === "question" && <AdminAsk userInfo={userInfo} setMenu={setMenu} />}

        {!userInfo && menu === "inquiryWrite" && (
          <InquiryWrite
            onSuccess={() => setMenu("myInquiries")}
            onCancel={() => setMenu("myInquiries")}
          />
        )}

        {!userInfo && menu === "myInquiries" && (
          <MyInquiryList
            onWrite={() => setMenu("inquiryWrite")}
            onDetail={(id) => setMenu(`inquiryDetail:${id}`)}
          />
        )}

        {!userInfo && menu.startsWith("inquiryDetail:") && (
          <MyInquiryDetail
            inquiryId={menu.split(":")[1]}
            onBack={() => setMenu("myInquiries")}
          />
        )}

        {userInfo && menu === "allUser" && <AllUser />}
      </main>
    </div>
  );
};

export default Mypage;

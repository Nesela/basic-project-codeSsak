import { Link, useNavigate } from "react-router-dom";
import logImage from "../assets/1st_3team_logo.png";
import { logout, myInfo } from "../api/authAPI";

import "../css/Header.css";
import userImage from "../assets/userImage.png";
import CheckModal from "./mypage/checkModal";
import { useState } from "react";
const Header = () => {
  const navigate = useNavigate();
  const [modal, SetModal] = useState(false);
  const onLogout = async () => {
    try {
      const res = await logout();
      navigate("/login");
      console.log(res);
    } catch (e) {
      console.error(e);
    }
  };
  const home = async() =>{
    navigate("/", {state: {menu : "home"}});
  }
  const myPage = async () => {
    try {
      const res = await myInfo();
      console.log(res);
      navigate("/myPage", { state: { userInfo: res.data.data } });
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <>
    <header className="site-header">
      <img src={logImage} alt="CodeSsak 로고" className="header-logo" onClick={home}/>
      <div className="header-actions">
        <button type="button" className="header-mypage" onClick={myPage}>
          <img src={userImage} className="header-user" alt="마이페이지" />
        </button>
        <button type="button" className="header-logout" onClick={() => SetModal(true)}>
          로그아웃
        </button>
      </div>
    </header>
    {modal && (
      <CheckModal 
       message="정말 로그아웃하시겠습니까?"
       onConfirm={onLogout}
       onCancel={()=>SetModal(false)}
       />
    )}
    </>
  );
};


export default Header;

import "../../css/MyInfo.css";

const MyInfo = ({ user }) => {
  return (
    <div className="myinfo-container">
      <div className="myinfo-card">
        <div className="myinfo-list">
          
          <div className="myinfo-row">
            <span className="myinfo-label">아이디</span>
            <span className="myinfo-value">{user.username}</span>
          </div>

          <div className="myinfo-row">
            <span className="myinfo-label">이름</span>
            <span className="myinfo-value">{user.name}</span>
          </div>

          <div className="myinfo-row">
            <span className="myinfo-label">닉네임</span>
            <span className="myinfo-value">{user.nickname}</span>
          </div>

          <div className="myinfo-row">
            <span className="myinfo-label">전화번호</span>
            <span className="myinfo-value">
              {user.phone_num
                ? user.phone_num.replace(/^(\d{3})\d{4}(\d{4})$/, "$1-****-$2")
                : "-"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default MyInfo;

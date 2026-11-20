import { useEffect, useState } from "react";
import { allUser } from "../../api/adminAPI";
const AllUser = () =>{
    const [users, setUsers] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPage, setTotalPage] = useState(0);
    useEffect(() => {
        const allUsers = async (page) => {
            try{
                const res = await allUser(page, 5);
                setUsers(res.data);
                setTotalPage(res.pagination.totalPage);
            }catch(error){
                console.log(error);
            }
        }
        allUsers(page);
    }, [page])

    return(
        <section className="board-container">
        <div className="board-header">
        <h2>모든 user 정보</h2>
        </div>

      {/* user 표 */}
      <div className="board-table-wrapper">
        <table className="board-table">
          <thead>
            <tr>
              <th>이름</th>
              <th>닉네임</th>
              <th>전화번호</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>

                <td>
                  {user.nickname}
                </td>

                <td>
                 {user.phone_num}
                </td>

              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="3" className="board-empty">
                  유저가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        {Array.from({ length: totalPage }, (_, i) => i + 1).map((num) => (
          <button
            key={num}
            onClick={() => {
                setPage(num);
            }}
          >
            {num}
          </button>
        ))}
      </div>
    </section>
    );
}

export default AllUser;
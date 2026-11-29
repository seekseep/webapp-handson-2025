import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteTeam, getTeam, updateTeam } from "../storage";

function TeamSingle () {
  const param = useParams();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await updateTeam(team);
      alert("保存しました");
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = () => {
    alert("削除しました");
    deleteTeam(param.teamId);
    navigate("/");
  }

  const load = async (teamId) => {
    setLoading(true);
    try {
      const team = await getTeam(teamId);
      setTeam(team);
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(param.teamId);
  }, [param.teamId])

  return (
    <div>
      <h1>組織詳細</h1>
      <p>
        <Link to="./customers">顧客一覧</Link>
      </p>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラー: {error.message}</p>}
      {team && (
        <form onSubmit={handleSubmit}>
          <div>
            <label>
              名前:
              <input
                type="text" name="name" value={team.name}
                onChange={event => setTeam({ ...team, name: event.target.value })} />
            </label>
          </div>
          <button type="submit">保存</button>
          <button type="button" onClick={handleDelete}>削除</button>
        </form>
      )}
      <hr />
      <Link to="/">組織一覧に戻る</Link>
    </div>
  );
}

export default TeamSingle;

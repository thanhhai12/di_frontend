import { useSelector } from "react-redux";

function ProjectDetailPage() {
  const selectedGame = useSelector((state) => state.game.selectedGame);

  return (
    <div className="flex flex-col items-center mt-10">
      <h1 className="font-bold text-xl">{selectedGame.app_full_name} Analysis</h1>
    </div>
  )
}

export default ProjectDetailPage
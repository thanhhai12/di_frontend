import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";

function GameSelector() {
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const gameName = () => {
    if (selectedGame) {
      return selectedGame.app_name;
    } else {
      return 'Select a game';
    }
  }

  return (
    <div>

      <NavLink end to="/project-list" className="block">
        <Button severity="secondary" style={{ padding: "5px 20px 5px 20px" }}>
          {selectedGame ? <img src={selectedGame && selectedGame.icon_url} className='w-[40px] mr-4' /> : null}
          {gameName()}
        </Button>
      </NavLink>
    </div>

  );
}

export default GameSelector;
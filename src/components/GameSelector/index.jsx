import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";

function GameSelector() {
  const selectedGame = useSelector((state) => state.selectedGame);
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
        <Button severity="secondary" label={gameName()} style={{ padding: "10px 20px 10px 20px"}}>
          <img />
        </Button>
      </NavLink>
    </div>

  );
}

export default GameSelector;
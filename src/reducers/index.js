import { combineReducers } from "redux";

import counter from "./counter";
import selectedGame from "./GameSelect";

const allReducers = combineReducers({
  counter,
  selectedGame
  // add more reducers here
});


export default allReducers;
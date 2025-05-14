import { combineReducers } from "redux";

import counter from "./counter";
import gameSelectReducer from "./GameSelect";
import experimentReducer from './ExperimentSelect';

const allReducers = combineReducers({
  counter,
  game: gameSelectReducer,
  experiment: experimentReducer,
  // add more reducers here
});


export default allReducers;
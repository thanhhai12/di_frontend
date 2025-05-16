import { combineReducers } from "redux";

import counter from "./counter";
import gameSelectReducer from "./GameSelect";
import experimentReducer from './ExperimentSelect';
import { ticketSelectReducer } from './TicketSelect';

const allReducers = combineReducers({
  counter,
  game: gameSelectReducer,
  experiment: experimentReducer,
  ticket: ticketSelectReducer,
  // add more reducers here
});


export default allReducers;
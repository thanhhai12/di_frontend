import { combineReducers } from "redux";

import counter from "./counter";
import gameSelectReducer from "./GameSelect";
import experimentReducer from './ExperimentSelect';
import { ticketSelectReducer } from './TicketSelect';
import userProfileReducer from './UserProfileReduce'
import userPersonaReducer from "./UserPersonaReduce";

const allReducers = combineReducers({
  counter,
  game: gameSelectReducer,
  experiment: experimentReducer,
  ticket: ticketSelectReducer,
  user: userProfileReducer,
  userPersonaPage: userPersonaReducer,
});


export default allReducers;
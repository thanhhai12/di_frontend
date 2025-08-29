import { combineReducers } from "redux";

import counter from "./counter";
import appSelectReducer from "./AppSelect";
import experimentReducer from './ExperimentSelect';
import { ticketSelectReducer } from './TicketSelect';
import userProfileReducer from './UserProfileReduce'
import userPersonaReducer from "./UserPersonaReduce";
import sankeyReducer from "./UserFlowReduce";
import filterReducer from "./FilterReduce";

const allReducers = combineReducers({
  counter,
  game: appSelectReducer,
  experiment: experimentReducer,
  ticket: ticketSelectReducer,
  user: userProfileReducer,
  userPersonaPage: userPersonaReducer,
  sankey: sankeyReducer,
  filter: filterReducer,
});


export default allReducers;
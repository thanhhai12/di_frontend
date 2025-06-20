import { INCREMENT_SANKEY_REFRESHCOUNT, RESET_SANKEY_REFRESHCOUNT } from '../action/UserFlowSelect';

const initialState = {
  refreshcount: 0,
};

export default function sankeyReducer(state = initialState, action) {
  switch (action.type) {
    case INCREMENT_SANKEY_REFRESHCOUNT:
      return {
        ...state,
        refreshcount: state.refreshcount + 1,
      };
    case RESET_SANKEY_REFRESHCOUNT:
      return {
        ...state,
        refreshcount: 0,
      };
    default:
      return state;
  }
}
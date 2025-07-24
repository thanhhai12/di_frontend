import { SET_FILTERS, CLEAR_FILTERS } from '../action/FilterSelect';

const initialState = {
  filters: null,
};


export const filterReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_FILTERS:
      return {
        ...state,
        filters: action.payload
      };
    case CLEAR_FILTERS:
      return {
        ...state,
        filters: null
      };
    default:
      return state;
  }
};

export default filterReducer;
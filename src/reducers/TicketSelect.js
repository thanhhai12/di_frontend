import { SELECT_TICKET, CLEAR_TICKET } from '../action/TicketSelect';

const initialState = {
  selectedTicket: null
};

export const ticketSelectReducer = (state = initialState, action) => {
  switch (action.type) {
    case SELECT_TICKET:
      return {
        ...state,
        selectedTicket: action.payload
      };
    case CLEAR_TICKET:
      return {
        ...state,
        selectedTicket: null
      };
    default:
      return state;
  }
};
export const SELECT_TICKET = 'SELECT_TICKET';
export const CLEAR_TICKET = 'CLEAR_TICKET';

export const selectTicket = (ticket) => {
  return {
    type: SELECT_TICKET,
    payload: ticket,
  };
};

export const clearTicket = () => {
  return {
    type: CLEAR_TICKET,
    payload: null,
  };
};
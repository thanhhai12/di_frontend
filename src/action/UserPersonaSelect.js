export const SELECT_USER_PERSONA = 'SELECT_USER_PERSONA';
export const CLEAR_USER_PERSONA = 'CLEAR_USER_PERSONA';

export const selectUserPersona = (user) => {
  return {
    type: SELECT_USER_PERSONA,
    payload: user,
  };
};

export const clearUserPersona = () => {
  return {
    type: CLEAR_USER_PERSONA,
    payload: null,
  };
};
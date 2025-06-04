import { SELECT_USER_PERSONA, CLEAR_USER_PERSONA } from '../action/UserPersonaSelect';

const initialState = {
  userProfile: null,
};


export const userPersonaReducer = (state = initialState, action) => {
  switch (action.type) {
    case SELECT_USER_PERSONA:
      return {
        ...state,
        userPersonaUser: action.payload
      };
    case CLEAR_USER_PERSONA:
      return {
        ...state,
        userPersonaUser: null
      };
    default:
      return state;
  }
};

export default userPersonaReducer;
import { SET_USER_PROFILE, CLEAR_USER_PROFILE } from '../action/UserProfile';

const initialState = {
  userProfile: null,
};


export const userProfileReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_USER_PROFILE:
      return {
        ...state,
        userProfile: action.payload
      };
    case CLEAR_USER_PROFILE:
      return {
        ...state,
        userProfile: null
      };
    default:
      return state;
  }
};

export default userProfileReducer;
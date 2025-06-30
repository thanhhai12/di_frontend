const initialState = {
  selectedGame: null
};

export const AppSelectReducer = (state = initialState, action) => {
  switch (action.type) {
    case "REGISTER":
      return {
        ...state,
        selectedGame: action.payload
      };
    case "DELETE":
      return {
        ...state,
        selectedGame: {}
      };
    default:
      return state;
  }
};

export default AppSelectReducer;

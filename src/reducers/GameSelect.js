export const gameSelectReducer = (state = null, action) => {
  switch (action.type) {
    case "REGISTER":
      return state = action.payload;
    case "DELETE":
      return state = null;
    default:
      return state;
  }
};

export default gameSelectReducer;

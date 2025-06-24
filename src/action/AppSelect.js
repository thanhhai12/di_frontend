export const selectApp = (game) => {
  return {
    type: "REGISTER",
    payload: game,
  };
};
export const deselectApp = () => {
  return {
    type: "DELETE",
    payload: null,
  };
};


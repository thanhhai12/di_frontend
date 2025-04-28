export const selectGame = (game) => {
  return {
    type: "REGISTER",
    payload: game,
  };
};
export const deselectGame = () => {
  return {
    type: "DELETE",
    payload: null,
  };
};


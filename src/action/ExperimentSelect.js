export const SELECT_EXPERIMENT = 'SELECT_EXPERIMENT';
export const CLEAR_EXPERIMENT = 'CLEAR_EXPERIMENT';

export const selectExperiment = (experiment) => {
  return {
    type: SELECT_EXPERIMENT,
    payload: experiment,
  };
};
export const deselectExperiment = () => {
  return {
    type: CLEAR_EXPERIMENT,
    payload: null,
  };
};


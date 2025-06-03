import { SELECT_EXPERIMENT, CLEAR_EXPERIMENT } from '../action/ExperimentSelect';

const initialState = {
  selectedExperiment: null,
  experimentList: []
};


export const experimentReducer = (state = initialState, action) => {
  switch (action.type) {
    case SELECT_EXPERIMENT:
      return {
        ...state,
        selectedExperiment: action.payload
      };
    case CLEAR_EXPERIMENT:
      return {
        ...state,
        selectedExperiment: null
      };
    default:
      return state;
  }
};

export default experimentReducer;
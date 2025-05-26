import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import ThemeProvider from './utils/ThemeContext';
import App from './App';
import { Provider } from 'react-redux';
import { PrimeReactProvider } from "primereact/api";
import "primereact/resources/themes/lara-light-cyan/theme.css";
import allReducers from "./reducers";

import { configureStore } from "@reduxjs/toolkit";

const store = configureStore({
  reducer: allReducers,
});



ReactDOM.createRoot(document.getElementById('root')).render(
  // <React.StrictMode>
    <Router>
      <ThemeProvider>
        <PrimeReactProvider>
          <Provider store={store}>
            <App />
          </Provider>
        </PrimeReactProvider>
      </ThemeProvider>
    </Router>
  // </React.StrictMode>
);

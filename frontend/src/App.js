import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SolarQuoteForm from "./components/SolarQuoteForm";
import LoadingPage from "./components/LoadingPage";
import QuotePage from "./components/QuotePage";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SolarQuoteForm />} />
          <Route path="/loading" element={<LoadingPage />} />
          <Route path="/:prospectSlug/quote/:submissionId" element={<QuotePage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
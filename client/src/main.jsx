import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AudioProvider } from './context/AudioContext.jsx';
import { QuestProvider } from './context/QuestContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AudioProvider>
      <QuestProvider>
        <App />
      </QuestProvider>
    </AudioProvider>
  </React.StrictMode>
);

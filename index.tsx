import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Fix: Augment global JSX namespace to include React Three Fiber intrinsic elements
// and ensure standard HTML elements are also supported via index signature.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
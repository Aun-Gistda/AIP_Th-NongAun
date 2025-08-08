import React, { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

import LinearDeterminate from '/src/Compnent/LoadingLinear.jsx';

import Dashboard2D from '/src/Compnent/2D/Dashboard_Map2d.jsx';
import Dashboard3D from '/src/Compnent/3D/Dashboard_Map3d.jsx';

import Login from '/src/Compnent/Login/LoginPage.jsx';

import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from 'react-router-dom';

// ตัวอย่างเช็คสถานะ login จาก localStorage
const isLoggedIn = () => {
  return localStorage.getItem('isLoggedIn') === 'true';
};

// ProtectedRoute component สำหรับป้องกันหน้า
function ProtectedRoute({ children }) {
  if (!isLoggedIn()) {
    // ถ้ายังไม่ login ให้ redirect ไปหน้า login
    return <Navigate to="/" replace />;
  }
  return children;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Suspense fallback={<LinearDeterminate />}>
        <Login />
      </Suspense>
    ),
  },
  {
    path: '/2Dmap',
    element: (
      <Suspense fallback={<LinearDeterminate />}>
        <ProtectedRoute>
          <Dashboard2D />
        </ProtectedRoute>
      </Suspense>
    ),
  },
  {
    path: '/3Dmap',
    element: (
      <Suspense fallback={<LinearDeterminate />}>
        <ProtectedRoute>
          <Dashboard3D />
        </ProtectedRoute>
      </Suspense>
    ),
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);

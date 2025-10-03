// app/components/Sidebar.tsx
"use client";

import { useAuth } from "../context/AuthContext";
import Link from "next/link";

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside
      style={{
        width: "240px",
        height: "100vh",
        position: "fixed",
        top: 0,
        left: 0,
        backgroundColor: "#2c3e50",
        color: "#ecf0f1",
        padding: "20px 0",
        boxShadow: "2px 0 10px rgba(0,0,0,0.1)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: "0 24px",
          marginBottom: "30px",
          borderBottom: "1px solid #34495e",
          paddingBottom: "16px",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "1.5rem",
            fontWeight: 600,
            color: "#fff",
          }}
        >
          🎯 Sorteos
        </h2>
      </div>

      {/* Menú */}
      <nav style={{ flex: 1, padding: "0 16px" }}>
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          <li style={{ marginBottom: "8px" }}>
            <Link
              href="/ventas"
              style={{
                display: "block",
                padding: "10px 16px",
                borderRadius: "8px",
                color: "#ecf0f1",
                textDecoration: "none",
                transition: "background 0.3s",
                fontWeight: 500,
              }}
              className="active-link" // Puedes estilizar con CSS
            >
              💰 Ventas
            </Link>
          </li>
          <li style={{ marginBottom: "8px" }}>
            <Link
              href="/premios"
              style={{
                display: "block",
                padding: "10px 16px",
                borderRadius: "8px",
                color: "#ecf0f1",
                textDecoration: "none",
                transition: "background 0.3s",
                fontWeight: 500,
              }}
            >
              🎁 Premios
            </Link>
          </li>
          <li style={{ marginBottom: "8px" }}>
            <Link
              href="/sortear"
              style={{
                display: "block",
                padding: "10px 16px",
                borderRadius: "8px",
                color: "#ecf0f1",
                textDecoration: "none",
                transition: "background 0.3s",
                fontWeight: 500,
              }}
            >
              🎲 Sortear
            </Link>
          </li>
        </ul>
      </nav>

      {/* Usuario y Logout */}
      {user && (
        <div
          style={{
            borderTop: "1px solid #34495e",
            paddingTop: "16px",
            padding: "16px 24px",
            marginTop: "auto",
          }}
        >
          <p style={{ margin: 0, fontSize: "14px", color: "#bdc3c7" }}>
            👤 <strong>{user.nombre}</strong>
          </p>
          <button
            onClick={logout}
            style={{
              width: "100%",
              marginTop: "12px",
              padding: "8px",
              background: "#e74c3c",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            🔐 Cerrar sesión
          </button>
        </div>
      )}
    </aside>
  );
}
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Header"; // Ajusta la ruta si es necesario
import styles from "./page.module.css";

const API_URL = "http://localhost:8080/v1/sorteo/ventas";
const API_PREMIOS_URL = "http://localhost:8080/v1/sorteo/premios";

export default function VentasPage() {
  const [search, setSearch] = useState("");
  const [selectedPremio, setSelectedPremio] = useState(0);
  const [ventas, setVentas] = useState<any[]>([]);
  const [premios, setPremios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPremios();
    fetchVentas();
  }, []);

  const fetchVentas = async (premioId?: number) => {
    try {

      const url = premioId && premioId !== 0 ? `${API_URL}?premio_id=${premioId}` : `${API_URL}?premio_id=0`;

      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      const mappedVentas = data.map((v: any) => ({
        id: v.premioId,
        ticket: v.ticket,
        comprador: v.comprador,
        premio: v.premio,
        estado: v.estado,
        fecha: v.fechaCompra,
        precio: v.monto,
      }));

      setVentas(mappedVentas);
      setError(null);
    } catch (err: any) {
      console.error("Error al cargar ventas:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch de premios para el selector
  const fetchPremios = async () => {
    try {
      const response = await fetch(API_PREMIOS_URL, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setPremios(data); 
    } catch (err) {
      console.error("Error al cargar premios:", err);
    }
  };

  const filteredVentas = ventas.filter((venta) => {
    const matchesSearch =
      venta.comprador.toLowerCase().includes(search.toLowerCase()) ||
      venta.premio.toLowerCase().includes(search.toLowerCase());
    console.log("premio seleccionado: ", selectedPremio);
    console.log("venta.idPremio: ", venta.idPremio," = ", "selectedPremio: ", selectedPremio);
    const matchesPremio = selectedPremio === 0 || venta.id === selectedPremio;

    return matchesSearch && matchesPremio;
  });

  return (
    <>
      <Sidebar />
      <main
        style={{
          marginLeft: "240px",
          padding: "20px 32px",
          minHeight: "100vh",
          backgroundColor: "#f9f9fb",
        }}
      >
        <h1>Ventas</h1>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <input
              type="text"
              placeholder="Buscar"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
            <button className={styles.searchButton}>🔍</button>
          </div>

          <select
            value={selectedPremio}
            onChange={(e) => {
              const premioId = parseInt(e.target.value);
              setSelectedPremio(premioId);
              fetchVentas(premioId);
            }}
            className={styles.select}
          >
            <option value="todos">Seleccionar Premio</option>
            {premios.map((premio) => (
              <option key={premio.id} value={premio.id}>
                {premio.nombre}
              </option>
            ))}
          </select>

          <button className={styles.downloadButton}>Descargar Reporte</button>
        </div>

        {loading && <p>Cargando ventas...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Comprador</th>
                <th>Premio</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Precio</th>
              </tr>
            </thead>
            <tbody>
              {filteredVentas.map((venta, index) => (
                <tr key={index}>
                  <td>{venta.ticket}</td>
                  <td>{venta.comprador}</td>
                  <td>{venta.premio}</td>
                  <td>{venta.estado}</td>
                  <td>{venta.fecha}</td>
                  <td>{venta.precio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Header"; // Ajusta la ruta si es necesario
import styles from "./page.module.css";

const API_URL = "http://localhost:8080/v1/sorteo/tickets";
const API_PREMIOS_URL = "http://localhost:8080/v1/sorteo/premios";

export default function SorteoPage() {
    const [selectedPremio, setSelectedPremio] = useState<number | null>(null);
    const [ventas, setVentas] = useState<any[]>([]);
    const [premios, setPremios] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [ganador, setGanador] = useState<any | null>(null);

    useEffect(() => {
        fetchPremios();
    }, []);

    const fetchVentas = async (premioId: number) => {
        try {
            const url = `${API_URL}?premio_id=${premioId}`;

            const response = await fetch(url, {
                method: "GET",
                headers: { "Content-Type": "application/json" },
            });

            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            const mappedVentas = data.map((v: any) => ({
                id: v.id,
                ticket: v.numero,
                comprador: v.comprador,
                premio: v.premio,
                estado: v.estado
            }));
            console.log("ventas: ",mappedVentas);
            setVentas(mappedVentas);
            setGanador(null); // Resetear ganador al cambiar de premio
            setError(null);
        } catch (err: any) {
            console.error("Error al cargar ventas:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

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

    const handleSortear = () => {
        if (ventas.length === 0) {
            alert("No hay tickets para este premio.");
            return;
        }
        console.log("ventas: ", ventas.filter(v => v.estado === 1))
        const ticketsActivos = ventas.filter(v => v.estado === 1);

        if (ticketsActivos.length === 0) {
            alert("No hay tickets activos para sortear.");
            return;
        }

        const randomIndex = Math.floor(Math.random() * ticketsActivos.length);
        setGanador(ticketsActivos[randomIndex]);
    };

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
                {/* Selector de premio */}
                <div className={styles.filters} style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "32px" }}>
                    <select
                        value={selectedPremio || ""}
                        onChange={(e) => {
                            const premioId = parseInt(e.target.value);
                            setSelectedPremio(premioId);
                            setLoading(true);
                            fetchVentas(premioId);
                        }}
                        className={styles.select}
                        style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", minWidth: "200px" }}
                    >
                        <option value="">Seleccionar Premio</option>
                        {premios.map((premio) => (
                            <option key={premio.id} value={premio.id}>
                                {premio.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Mensajes de carga o error */}
                {loading && <p>Cargando tickets...</p>}
                {error && <p style={{ color: "red" }}>{error}</p>}

                {/* Nombre del premio seleccionado */}
                {selectedPremio && (
                    <div style={{ textAlign: "center", margin: "20px 0" }}>
                        <h2 style={{ fontSize: "2rem", fontWeight: "bold", color: "#333" }}>
                            {premios.find(p => p.id === selectedPremio)?.nombre || "Premio"}
                        </h2>
                    </div>
                )}

                {/* Contenedor de tickets estilo ruleta */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        alignItems: "center",
                        margin: "40px auto",
                        maxWidth: "500px",
                    }}
                >
                    {ventas.length > 0 && (
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                gap: "8px",
                                height: "300px",
                                width: "100%",
                                maxWidth: "500px",
                                margin: "40px auto",
                                overflow: "hidden",
                                position: "relative",
                                borderRadius: "12px",
                                backgroundColor: "#f9f9fb",
                                padding: "16px",
                            }}
                        >
                            {(() => {
                                const selectedIndex = ganador
                                    ? ventas.findIndex(v => v.id === ganador.id)
                                    : 2;

                                const indicesToShow = [-2, -1, 0, 1, 2].map(offset => selectedIndex + offset);

                                return indicesToShow.map((idx, position) => {
                                    const venta = ventas[idx];
                                    const isVisible = idx >= 0 && idx < ventas.length;

                                    // Escalas y opacidades según posición
                                    const scale = position === 2 ? 1 : position === 1 || position === 3 ? 0.85 : 0.7;
                                    const opacity = position === 2 ? 1 : position === 1 || position === 3 ? 0.8 : 0.5;
                                    const width = position === 2 ? "100%" : position === 1 || position === 3 ? "90%" : "80%";
                                    const bgColor = position === 2
                                        ? ganador?.id === venta?.id ? "#D1CDCD" : "#DBD9D9"
                                        : "#EDEBEB";
                                    const color = position === 2 ? "#000" : "#666";
                                    const fontWeight = position === 2 ? "bold" : "normal";
                                    const border = position === 2
                                        ? ganador?.id === venta?.id ? "2px solid #d9d9d9" : "1px solid #ccc"
                                        : "1px solid #eee";

                                    return (
                                        <div
                                            key={idx}
                                            style={{
                                                padding: "12px 20px",
                                                borderRadius: "12px",
                                                backgroundColor: isVisible ? bgColor : "transparent",
                                                border: isVisible ? border : "none",
                                                width: width,
                                                textAlign: "center",
                                                fontSize: "16px",
                                                fontWeight: fontWeight,
                                                color: isVisible ? color : "transparent",
                                                opacity: isVisible ? opacity : 0,
                                                transform: `scale(${scale})`,
                                                transformOrigin: "center",
                                                transition: "all 0.3s ease",
                                                zIndex: position === 2 ? 10 : 5 - Math.abs(position - 2),
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                boxShadow: position === 2 && ganador?.id === venta?.id
                                                    ? "0 4px 12px #d9d9d9"
                                                    : "0 2px 4px #d9d9d9",
                                            }}
                                        >
                                            {isVisible ? `${venta.ticket} - ${venta.comprador}` : ""}
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    )}
                </div>

                {/* Botón Sortear (solo visible si hay premio y tickets) */}
                {selectedPremio && ventas.length > 0 && (
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            marginTop: "40px",
                            marginBottom: "20px",
                        }}
                    >
                        <button
                            onClick={handleSortear}
                            className={styles.sortearBtn}
                        >
                            Sortear
                        </button>
                    </div>
                )}

                {/* Mensaje de ganador */}
                {ganador && (
                    <div
                        style={{
                            textAlign: "center",
                            marginTop: "40px",
                            padding: "20px",
                            backgroundColor: "#d4edda",
                            border: "1px solid #c3e6cb",
                            borderRadius: "8px",
                            color: "#155724",
                            fontWeight: "bold",
                            fontSize: "18px",
                        }}
                    >
                        🎉 ¡El ganador es: <strong>{ganador.comprador}</strong> con el ticket <strong>{ganador.ticket}</strong>!
                    </div>
                )}
            </main>
        </>
    );
}
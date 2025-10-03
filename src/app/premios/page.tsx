// app/premios/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Header";
import styles from "./page.module.css";

const API_URL = "http://localhost:8080/v1/sorteo/premios";
const API_URL_INSERT = "http://localhost:8080/v1/sorteo/insertPremio";

export default function PremiosPage() {
    const { user } = useAuth();
    const [search, setSearch] = useState("");
    const [premios, setPremios] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);

    // Estado del formulario
    const [nuevoPremio, setNuevoPremio] = useState({
        nombre: "",
        descripcion: "",
        precio: "",
        cantTickets: "",
        fechaSorteo: "",
        imagen: null as string | null,
        imagenFile: null as File | null,
    });

    useEffect(() => {
        fetchPremios();
    }, []);

    const fetchPremios = async () => {
        try {
            setLoading(true);
            const response = await fetch(API_URL, {
                method: "GET",
                headers: { "Content-Type": "application/json" },
            });

            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            const premiosNormalizados = data.map((p: any) => ({
                id: p.id,
                codigo: `#${p.id}`,
                nombre: p.nombre || p.premio || "Sin nombre",
                imagenUrl:
                    p.imagen_url || p.imagen || "https://via.placeholder.com/150",
                estado: p.estado === 1 ? "Activo" : "Inactivo",
                fecha: p.fechaSorteo
                    ? new Date(p.fechaSorteo).toLocaleDateString("es-ES")
                    : "N/A",
                precioTicket: `${new Intl.NumberFormat("es-ES", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                }).format(parseFloat(p.precio) || 0)} Gs`,
            }));

            setPremios(premiosNormalizados);
        } catch (err: any) {
            console.error("Error al cargar premios:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const filteredPremios = premios.filter(
        (premio) =>
            premio.nombre.toLowerCase().includes(search.toLowerCase()) ||
            premio.codigo.toLowerCase().includes(search.toLowerCase())
    );

    // Manejar cambios en el formulario
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setNuevoPremio((prev) => ({ ...prev, [name]: value }));
    };

    // Enviar el formulario
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setShowModal(false);
        try {
            const formData = new FormData();
            formData.append("nombre", nuevoPremio.nombre);
            formData.append("descripcion", nuevoPremio.descripcion);
            formData.append("precio_ticket", nuevoPremio.precio);
            formData.append("total_ticket", nuevoPremio.cantTickets);
            formData.append("fecha_sorteo", nuevoPremio.fechaSorteo);
            if (nuevoPremio.imagenFile) {
                formData.append("imagen", nuevoPremio.imagenFile);
            }
            const response = await fetch(API_URL_INSERT, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) throw new Error("Error al crear el premio");

            await fetchPremios();
            // Cerrar modal y limpiar formulario
            setShowModal(false);
            setNuevoPremio({
                nombre: "",
                descripcion: "",
                precio: "",
                cantTickets: "",
                fechaSorteo: "",
                imagen: null,
                imagenFile: null,
            });
        } catch (err: any) {
            setError(err.message);
        }finally { setLoading(false); }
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
                {/* Modal de carga */}
                {loading && (
                    <div style={modalStyle}>
                        <div
                            style={{ ...modalContentStyle, textAlign: "center", padding: "40px" }}
                        >
                            <div className={styles.spinner}></div>
                            <p style={{ margin: "16px 0 0", fontSize: "16px", color: "#333" }}>
                                Cargando premios...
                            </p>
                        </div>
                    </div>
                )}

                {/* Modal de error */}
                {error && !loading && (
                    <div style={modalStyle}>
                        <div
                            style={{
                                ...modalContentStyle,
                                border: "2px solid #dc3545",
                                padding: "32px",
                            }}
                        >
                            <p
                                style={{
                                    margin: "0",
                                    fontSize: "16px",
                                    color: "#d32f2f",
                                    lineHeight: "1.6",
                                }}
                            >
                                ❌ {error}
                            </p>
                            <button
                                onClick={() => setError(null)}
                                style={{
                                    marginTop: "20px",
                                    padding: "8px 16px",
                                    background: "#0070f3",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "6px",
                                    cursor: "pointer",
                                }}
                            >
                                Aceptar
                            </button>
                        </div>
                    </div>
                )}

                <div className={styles.container}>
                    <h1>Premios</h1>

                    {/* Filtros */}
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

                        <button
                            className={styles.loadButton}
                            onClick={() => setShowModal(true)}
                        >
                            Cargar Premio
                        </button>
                    </div>

                    {/* Tabla */}
                    {!loading && !error && (
                        <div className={styles.tableContainer}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Premio</th>
                                        <th>Imagen</th>
                                        <th>Estado</th>
                                        <th>Fecha</th>
                                        <th>Precio x Ticket</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPremios.length > 0 ? (
                                        filteredPremios.map((premio) => (
                                            <tr key={premio.id}>
                                                <td>{premio.codigo}</td>
                                                <td>{premio.nombre}</td>
                                                <td>
                                                    <button
                                                        className={styles.imageButton}
                                                        onClick={() =>
                                                            window.open(premio.imagenUrl, "_blank")
                                                        }
                                                    >
                                                        Ver Imagen 🖼️
                                                    </button>
                                                </td>
                                                <td>{premio.estado}</td>
                                                <td>{premio.fecha}</td>
                                                <td>{premio.precioTicket}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} style={{ textAlign: "center" }}>
                                                No se encontraron premios
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal para cargar premio */}
            {showModal && !loading &&(
                <div style={modalStyle}>
                    <div style={modalContentStyle}>
                        <h2 style={{ margin: "0 0 16px 0" }}>Cargar Nuevo Premio</h2>
                        <form
                            onSubmit={handleSubmit}
                            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                        >
                            <input
                                type="text"
                                name="nombre"
                                placeholder="Nombre del premio"
                                value={nuevoPremio.nombre}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                            <textarea
                                name="descripcion"
                                placeholder="Descripción"
                                value={nuevoPremio.descripcion}
                                onChange={handleChange}
                                required
                                style={{ ...inputStyle, height: "80px" }}
                            />
                            <input
                                type="number"
                                name="precio"
                                placeholder="Precio por ticket"
                                value={nuevoPremio.precio}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                            <input
                                type="number"
                                name="cantTickets"
                                placeholder="Cantidad tickets a habilitar"
                                value={nuevoPremio.cantTickets}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                            <input
                                type="date"
                                name="fechaSorteo"
                                placeholder="Fecha de sorteo"
                                value={nuevoPremio.fechaSorteo}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        if (!file.type.startsWith("image/")) {
                                            alert("Por favor, selecciona un archivo de imagen válido.");
                                            return;
                                        }
                                        setNuevoPremio((prev) => ({ ...prev, imagenFile: file }));
                                    }
                                }}
                                style={{
                                    padding: "8px",
                                    border: "1px solid #ccc",
                                    borderRadius: "4px",
                                    fontSize: "14px",
                                }}
                            />
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                    gap: "8px",
                                    marginTop: "16px",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    style={{
                                        padding: "8px 16px",
                                        background: "#6c757d",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "4px",
                                        cursor: "pointer",
                                    }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    style={{
                                        padding: "8px 16px",
                                        background: "#28a745",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "4px",
                                        cursor: "pointer",
                                    }}
                                >
                                    Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

// Estilos en línea para los modales
const modalStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
};

const modalContentStyle: React.CSSProperties = {
    backgroundColor: "#fff",
    padding: "24px",
    borderRadius: "12px",
    width: "90%",
    maxWidth: "500px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
};

const inputStyle: React.CSSProperties = {
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    fontSize: "14px",
};

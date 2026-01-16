import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaShoppingCart,
  FaArrowLeft,
  FaTrashAlt,
  FaWhatsapp,
} from "react-icons/fa";
import { useProductoStore } from "../../context/useProducto";
import { useUbicacionStore } from "../../context/useUbicacionStore.jsX";
import SeleccionarUbicacion from "./UbicacionCliente";
import Swal from "sweetalert2";
import { CreatingPostAnimated } from "../../utils";
import { BsTrash } from "react-icons/bs";
import { MdAdd } from "react-icons/md";
import { useAuth, usePedidoStore } from "../../context/index.js";
import { FiPackage } from "react-icons/fi";

const VistaRestaurante = () => {
  const { negocioId } = useParams();
  const navigate = useNavigate();
  const carritoRef = useRef();
  const botonCarritoRef = useRef();
  const { user } = useAuth();
  const { calcularEnvio, envioCalculado, loadingEnvio, crearPedido } =
    usePedidoStore();

  const [carrito, setCarrito] = useState([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [negocio, setNegocio] = useState(null);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [cantidades, setCantidades] = useState({});
  const [busqueda, setBusqueda] = useState("");

  // nuevos estados para reflejar lo que devuelve el backend al crear el pedido
  const [pedidoCreado, setPedidoCreado] = useState(null); // { id, total, costoEnvio, distanciaKm }
  const [enviandoPedido, setEnviandoPedido] = useState(false);

  // 💰 Estados para Pago
  const [metodoPago, setMetodoPago] = useState("EFECTIVO"); // "EFECTIVO" | "TRANSFERENCIA"
  const [pagaCon, setPagaCon] = useState(""); // Valor ingresado por usuario (para efectivo)
  const [comprobanteFile, setComprobanteFile] = useState(null); // Archivo para transferencia
  const { subirComprobante } = usePedidoStore(); // funcion del store para subir imagen

  const { getProductosDisponiblesByNegocio } = useProductoStore();
  const { ubicacion, detalle, confirmada, resetUbicacion } =
    useUbicacionStore();

  useEffect(() => {
    if (confirmada && ubicacion?.lat && ubicacion?.lng && negocio?.id) {
      calcularEnvio(negocio.id, ubicacion.lat, ubicacion.lng);
    }
  }, [confirmada, ubicacion, negocio]);

  useEffect(() => {
    if (negocioId) {
      setLoading(true);
      getProductosDisponiblesByNegocio(negocioId)
        .then((data) => {
          if (data?.negocio)
            setNegocio({ ...data.negocio, usuario: data.usuario });
          if (data?.productos) setProductos(data.productos);
        })
        .catch(() => setError("Ocurrió un error al cargar el negocio."))
        .finally(() => setLoading(false));
    }
  }, [negocioId]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        carritoRef.current &&
        !carritoRef.current.contains(e.target) &&
        botonCarritoRef.current &&
        !botonCarritoRef.current.contains(e.target)
      ) {
        setMostrarCarrito(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const agregarAlCarrito = (item) => {
    const cantidad = cantidades[item.id] || 1;
    setAddingId(item.id);
    setTimeout(() => {
      setCarrito((prev) => {
        const existe = prev.find((p) => p.id === item.id);
        return existe
          ? prev.map((p) =>
            p.id === item.id ? { ...p, cantidad: p.cantidad + cantidad } : p
          )
          : [...prev, { ...item, cantidad }];
      });
      setCantidades((prev) => ({ ...prev, [item.id]: 1 })); // Reset a 1
      setAddingId(null);
    }, 400);
  };

  const actualizarCantidad = (productoId, operacion) => {
    setCantidades((prev) => {
      const actual = prev[productoId] || 1;
      let nueva = operacion === "sumar" ? actual + 1 : actual - 1;
      if (nueva < 1) nueva = 1;
      return { ...prev, [productoId]: nueva };
    });
  };

  const eliminarDelCarrito = (productoId) => {
    setCarrito((prev) => prev.filter((item) => item.id !== productoId));
  };

  // 🧮 Subtotal local (productos)
  const subtotalLocal = carrito.reduce(
    (acc, item) => acc + parseFloat(item.precio) * item.cantidad,
    0
  );

  // ========= NUEVO: helper para crear pedido en backend =========
  const crearPedidoEnBackend = async () => {
    if (!confirmada || !ubicacion?.lat || !ubicacion?.lng) {
      throw new Error("Debes confirmar tu ubicación antes de crear el pedido.");
    }
    if (!negocio?.id) throw new Error("Negocio no encontrado.");
    if (carrito.length === 0) throw new Error("Tu carrito está vacío.");

    const totalConEnvio = envioCalculado
      ? subtotalLocal + envioCalculado.costoEnvio
      : subtotalLocal;

    let comprobanteUrl = null;
    let montoVuelto = 0;

    // Validaciones de Pago
    if (metodoPago === "TRANSFERENCIA") {
      if (!comprobanteFile) {
        throw new Error("Por favor sube la foto del comprobante de transferencia.");
      }
      // Subir archivo
      comprobanteUrl = await subirComprobante(comprobanteFile);
    } else {
      // EFECTIVO
      if (pagaCon) {
        const valPaga = parseFloat(pagaCon);
        if (isNaN(valPaga) || valPaga < totalConEnvio) {
          throw new Error(`El monto con el que pagas debe ser mayor o igual al total ($${totalConEnvio.toFixed(2)})`);
        }
        montoVuelto = valPaga - totalConEnvio;
      }
    }

    const payload = {
      clienteId: user?.id,
      negocioId: negocio.id,
      productos: carrito.map((i) => ({
        productoId: i.id,
        cantidad: i.cantidad,
        precioUnitario: Number(i.precio),
      })),
      ubicacionCliente: {
        lat: ubicacion.lat,
        lng: ubicacion.lng,
        direccionTexto: detalle || "",
      },
      // Campos nuevos
      metodoPago,
      montoVuelto: metodoPago === "EFECTIVO" ? montoVuelto : 0,
      comprobantePagoUrl: comprobanteUrl,
    };

    // Usa el store
    const pedido = await crearPedido(payload);
    return pedido;
  };

  // ========= NUEVO: mensaje WhatsApp con datos REALES devueltos por backend =========
  function generarMensajeWhatsAppConPedido(pedido, carrito, usuario) {
    let mensaje = `Hola, quiero hacer este pedido (ID Pedido: #${pedido.id}):\n\n`;
    carrito.forEach((item) => {
      const precioUnitario = parseFloat(item.precio).toFixed(2);
      const precioTotal = (item.precio * item.cantidad).toFixed(2);
      mensaje += `- ${item.cantidad} x ${item.nombre} | P/U: $${precioUnitario} | Sub total: $${precioTotal}\n`;
    });

    mensaje += `\nEnvío: $${Number(pedido.costoEnvio).toFixed(2)}`;
    if (
      typeof pedido.distanciaKm !== "undefined" &&
      pedido.distanciaKm !== null
    )
      mensaje += `\nTotal: $${Number(pedido.total).toFixed(2)}\n\n`;

    if (usuario) {
      mensaje += `🧑 Datos del negocio/usuario:\nNombre: ${usuario.nombre ?? usuario.name ?? ""
        } ${usuario.apellido ?? usuario.surname ?? ""}\nID Usuario: ${usuario.id
        }\n`;
    }
    if (ubicacion) {
      mensaje += `📍 Ubicación:\nhttps://www.google.com/maps?q=${ubicacion.lat},${ubicacion.lng}\n`;
    }
    if (detalle) {
      mensaje += `📝 Detalles adicionales: ${detalle}\n`;
    }

    // Info de PAGO en el mensaje
    mensaje += `\n💳 Método de Pago: ${pedido.metodoPago || "EFECTIVO"}\n`;
    if (pedido.metodoPago === "TRANSFERENCIA" && pedido.comprobantePagoUrl) {
      mensaje += `📄 Comprobante: ${pedido.comprobantePagoUrl}\n`;
    } else if (pedido.montoVuelto > 0) {
      mensaje += `💵 Vuelto solicitado: $${Number(pedido.montoVuelto).toFixed(2)}\n`;
    }

    return mensaje;
  }

  // ========= NUEVO: handler del botón principal =========
  const handleCrearPedidoYWhatsapp = async () => {
    try {
      if (!confirmada) {
        return Swal.fire({
          icon: "warning",
          title: "Ubicación requerida",
          text: "Por favor confirma tu ubicación antes de hacer el pedido.",
        });
      }
      setEnviandoPedido(true);
      const pedido = await crearPedidoEnBackend();
      setPedidoCreado(pedido); // guardar para mostrar envío/total calculados en UI si el lateral sigue abierto

      const mensaje = generarMensajeWhatsAppConPedido(
        pedido,
        carrito,
        negocio?.usuario
      );
      const url = `https://wa.me/593997985449?text=${encodeURIComponent(
        mensaje
      )}`;
      window.open(url, "_blank");

      const result = await Swal.fire({
        icon: "success",
        title: "Pedido solicitado",
        text: "Tu pedido ha sido enviado por WhatsApp.",
        showCancelButton: true,
        confirmButtonText: "Ver mis pedidos",
        cancelButtonText: "OK",
        reverseButtons: true,
        customClass: {
          confirmButton: "btn mx-2",
          cancelButton: "btn bg-green-500 mx-2 ",
        },
        buttonsStyling: false, // 🔥 permite que se apliquen solo tus clases personalizadas
      });

      if (result.isConfirmed) {
        navigate("/mis-pedidos");
      }

      if (result.isConfirmed) {
        navigate("/mis-pedidos");
      }

      // limpiar carrito y ubicación
      setCarrito([]);
      setMetodoPago("EFECTIVO");
      setPagaCon("");
      setComprobanteFile(null);
      resetUbicacion();
      setPedidoCreado(null);
      setMostrarCarrito(false);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          err?.message ||
          "No se pudo crear el pedido. Revisa tu ubicación e inténtalo nuevamente.",
      });
    } finally {
      setEnviandoPedido(false);
    }
  };

  // Valores que mostramos en el panel del carrito
  const costoEnvioMostrado =
    pedidoCreado?.costoEnvio != null
      ? Number(pedidoCreado.costoEnvio).toFixed(2)
      : null;

  // 🧮 Total final: si hay envío calculado, súmalo
  const totalFinalMostrado = envioCalculado
    ? (subtotalLocal + envioCalculado.costoEnvio).toFixed(2)
    : subtotalLocal.toFixed(2);

  // Función para normalizar texto (quita tildes y pasa todo a minúsculas)
  const normalizar = (texto) =>
    texto
      ?.toLowerCase()
      .normalize("NFD") // separa las tildes del carácter
      .replace(/[\u0300-\u036f]/g, ""); // elimina las tildes

  // Filtrado en tiempo real con normalización
  const productosFiltrados = productos.filter((p) => {
    const nombre = normalizar(p.nombre);
    const descripcion = normalizar(p.descripcion || "");
    const termino = normalizar(busqueda);

    return nombre.includes(termino) || descripcion.includes(termino);
  });

  const productosAgrupados = productosFiltrados.reduce((acc, prod) => {
    const categoria = prod.tipo?.nombre || "Otros";
    if (!acc[categoria]) acc[categoria] = [];
    acc[categoria].push(prod);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-100 p-4 pb-24 relative">
      <div className="relative h-48 rounded-xl overflow-hidden mb-8 shadow-md">
        <img
          src={
            negocio?.imagenNegocio ||
            "https://atucucho-shop-bucket.s3.us-east-2.amazonaws.com/ImgStore/default%20negocio.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAZB3GGIDBPAGBKM7B%2F20250703%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20250703T003942Z&X-Amz-Expires=300&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEAAaCXVzLWVhc3QtMiJIMEYCIQDmCeAC9x2RIpSqBJwk%2BpmdwPYupdhvJQg83LgDJY8LKgIhAKNJ9TZRbjPBnUMNnVrGUCfniUaLRD6rlNBs1cT4NbYMKvYCCPr%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEQABoMNjIyNDQ3NzA2MzA2Igy1PpSNLiXd7z2TNiwqygKvNZmjBqz6y7EfZESNFCYhMksfwzSNtbyJLEepWGM8AnhyWmQTx%2F%2FnGNQSRxoWoITHIyxBi%2BVeZ9WR27PBzndXTZquYnWat%2Bdx1aUJLHlK0qAxi%2F4pP00h6VPQKW4ktbfD6i3tVq2Q5irUh7t7%2BSgO%2FWdWVMSAb2GTqFaSp9iyuTJFUp6e5jX%2B99sS9ZugjuHsZSG3D5%2F%2F8IfXzfszZUiL2HTtF7FuuTbllfFQuqeFHiRNMPDQ0gHCVzCmqV%2BtdZ4qGDKzAvMlR1zSfkmUvZiDEzNgFKT1HwhBFpNH5pWDIP7sa7Aeblk%2Bp6BzcLHWsHudA3NuhqK3qtj7zQr74aWCzm7BqP37%2BbuE2J5zz%2Fksac7fpR48tdiHIFiHlerzy%2B4%2B3btXXXx9C6LqVzTej%2B2%2B%2FXyvKy6vMntulSRzLJxIY2wjT%2BU1cAKvDoswm5mXwwY6rALg4OwTFZSfnu7NoszSDdLjH45WTUUyZDDeZxBh6rGLSvbxI5nHK9zOa8ukaXc4iw2dsX2TtRkkhZ8jpBWSFXl%2BYZWaxp2Sd%2B4zH6S8mwKCBKj%2Bgp1xR1tWaOHqnkeCnyzIrDQ%2FrVp2sEFsH5r4i8bHK6fy9Rdh28%2B6A4txMR%2FIXqodmWHcx%2BRJCDW0AqDW7nUOzYdZyOYvvETMR5j1g7f0LUOG%2BLp8X8S9TacRueFO4tBKPZ0IzGJwgjthcnrFh1rQsWNITib68WyoZPeT11mBfmZxc9SaWeXE8Plz%2FtyZPWkIScXSA2CQO8bf4id3r9PzmL0w0mCUWHx2Z2%2FVySveiE6zJ%2Fb7EbZl91%2FqcrTr4QRsDSyR7kg%2Fwltubky%2BsYyakhnq%2Ft3V5aXcHcE%3D&X-Amz-Signature=1b7f4b63534f43121d4376122b4a5f5e4c44c5703fa9abcfeb3df9271b2cd4eb&X-Amz-SignedHeaders=host&response-content-disposition=inline"
          }
          alt={negocio?.nombre || "Negocio"}
          className="w-full h-full object-cover brightness-75"
        />
        <div className="absolute inset-0 flex items-center justify-center text-white text-center px-4">
          <h1 className="text-3xl sm:text-4xl font-bold drop-shadow-lg">
            {negocio?.nombre || "Cargando..."}
          </h1>
        </div>
      </div>

      <div className="flex w-full justify-end px-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center mb-4 text-blue-600 hover:text-blue-800"
        >
          <FaArrowLeft className="mr-2" /> Volver
        </button>
      </div>
      <div className="max-w-md mx-auto mb-6">
        <input
          type="text"
          placeholder="Buscar producto..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full px-4 py-2 border-b-2 border-blue-600 bg-transparent text-gray-800 focus:outline-none placeholder-gray-400"
        />
      </div>
      {loading ? (
        <CreatingPostAnimated message="Cargando Productos...." />
      ) : error ? (
        <p className="text-center text-red-600">{error}</p>
      ) : productosFiltrados.length === 0 ? (
        <div className="text-center text-gray-500 mt-10">
          <FiPackage className="mx-auto w-20 h-20 opacity-70 mb-3 text-gray-400" />
          <p className="text-lg font-semibold">
            😔 No hay productos disponibles en este momento.
          </p>
          <p className="text-sm text-gray-400">
            Vuelve más tarde o revisa otro negocio.
          </p>
        </div>
      ) : (
        Object.entries(productosAgrupados).map(([categoria, items]) => (
          <div key={categoria} className="mb-6 text-center">
            <h2 className="text-center text-xl font-semibold capitalize mb-3">
              {categoria}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 md:grid-cols-5 gap-4 p-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg shadow overflow-hidden"
                >
                  <img
                    src={
                      item.imagen ||
                      "https://via.placeholder.com/400x200?text=Producto"
                    }
                    alt={item.nombre}
                    className="w-full aspect-square object-cover"
                  />
                  <div className="p-3">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {item.nombre}
                    </h3>
                    <p className="text-sm text-gray-600 mb-1">
                      {item.descripcion}
                    </p>
                    <p className="text-sm text-gray-600 mb-2">
                      ${parseFloat(item.precio).toFixed(2)}
                    </p>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <button
                        onClick={() => actualizarCantidad(item.id, "restar")}
                        className="px-2 py-1 rounded text-lg font-bold text-red-500"
                      >
                        <BsTrash />
                      </button>
                      <span className="min-w-[24px] text-center">
                        {cantidades[item.id] || 1}
                      </span>
                      <button
                        onClick={() => actualizarCantidad(item.id, "sumar")}
                        className="px-2 py-1 text-white bg-green-600 rounded text-lg font-bold"
                      >
                        <MdAdd />
                      </button>
                    </div>

                    <button
                      onClick={() => agregarAlCarrito(item)}
                      className="btn mx-auto mt-3"
                      disabled={addingId === item.id}
                    >
                      {addingId === item.id
                        ? "Añadiendo..."
                        : "Añadir al carrito"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      <button
        ref={botonCarritoRef}
        onClick={() => setMostrarCarrito((prev) => !prev)}
        className="fixed bottom-2 right-2 bg-blue-950 text-white p-3 rounded-full shadow-lg flex items-center justify-center z-50 gap-2"
      >
        <FaShoppingCart className="text-xl" />
        {carrito.length > 0 && (
          <span className="ml-1 text-sm bg-white text-blue-950 font-bold px-2 py-0.5 rounded-full">
            {carrito.reduce((sum, item) => sum + item.cantidad, 0)}
          </span>
        )}
      </button>

      {mostrarCarrito && (
        <div className="fixed inset-0 bg-black bg-opacity-30 z-40 flex justify-end ">
          <div
            ref={carritoRef}
            className="w-80 max-w-full bg-gray-100 h-full shadow-lg px-4 pt-4 pb-20 overflow-y-auto"
          >
            <div className="flex justify-center items-center gap-4 w-full bg-white p-2 text-blue-950 mb-4">
              <FaShoppingCart className=" text-2xl" />
              <h3 className="text-lg font-bold ">Tu carrito</h3>
            </div>
            <ul className="mb-4">
              {carrito.map((item) => (
                <li
                  key={item.id}
                  className=" flex gap-6 border-b bg-white px-2 py-4"
                >
                  <div className="w-full flex flex-col ">
                    <div className="flex  justify-between  text-sm mb-1">
                      <span>
                        <span className="font-bold text-green-600">
                          {item.cantidad}
                        </span>{" "}
                        x {item.nombre}
                      </span>
                      <span>${(item.precio * item.cantidad).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Precio unitario:</span>
                      <span>${parseFloat(item.precio).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center">
                    <button
                      onClick={() => eliminarDelCarrito(item.id)}
                      className=" text-red-600 mr-2 text-sm hover:underline"
                    >
                      <FaTrashAlt />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {/* ======= CAMBIO: se muestra envío dinámico si ya se creó el pedido ======= */}
            <div className="text-sm text-gray-600 bg-white px-4 py-2 flex justify-between">
              <span>Envío:</span>
              <span>
                {loadingEnvio
                  ? "Calculando..."
                  : envioCalculado
                    ? `$${envioCalculado.costoEnvio.toFixed(2)}`
                    : "—"}
              </span>
            </div>

            {/* ======= CAMBIO: total dinámico si ya se creó el pedido, sino subtotal ======= */}
            <div className="font-semibold text-md  text-white bg-blue-950 px-4 py-1 mb-3">
              Total: ${totalFinalMostrado}
            </div>

            {/* ======= SELECCIÓN DE MÉTODO DE PAGO ======= */}
            {confirmada && (
              <div className="bg-white p-4 mb-4 border-t border-gray-200">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  💳 Método de Pago
                </h4>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <label
                    className={`cursor-pointer border rounded-lg p-3 flex flex-col items-center gap-2 transition-all ${metodoPago === "EFECTIVO"
                        ? "border-green-500 bg-green-50 ring-2 ring-green-200"
                        : "border-gray-200 hover:border-green-300"
                      }`}
                  >
                    <input
                      type="radio"
                      name="metodoPago"
                      value="EFECTIVO"
                      checked={metodoPago === "EFECTIVO"}
                      onChange={() => setMetodoPago("EFECTIVO")}
                      className="hidden"
                    />
                    <div className="bg-green-100 p-2 rounded-full text-green-700">
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"></path><path d="M12 6c-3.309 0-6 2.691-6 6s2.691 6 6 6 6-2.691 6-6-2.691-6-6-6zm0 10c-2.206 0-4-1.794-4-4s1.794-4 4-4 4 1.794 4 4-1.794 4-4 4z"></path><path d="M12 11c-.551 0-1 .448-1 1s.449 1 1 1 1-.448 1-1-.449-1-1-1z"></path></svg>
                    </div>
                    <span className="font-semibold text-sm text-gray-700">Efectivo</span>
                  </label>

                  <label
                    className={`cursor-pointer border rounded-lg p-3 flex flex-col items-center gap-2 transition-all ${metodoPago === "TRANSFERENCIA"
                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-200"
                        : "border-gray-200 hover:border-blue-300"
                      }`}
                  >
                    <input
                      type="radio"
                      name="metodoPago"
                      value="TRANSFERENCIA"
                      checked={metodoPago === "TRANSFERENCIA"}
                      onChange={() => setMetodoPago("TRANSFERENCIA")}
                      className="hidden"
                    />
                    <div className="bg-blue-100 p-2 rounded-full text-blue-700">
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M2 8v4.001h1V18h20V12h1V8H2zm18 8H4v-4h16v4zM11 3H2v2h2v1h2V5h2v1h2V5h2v1h2V5h2v1h2V5h2V3z"></path></svg>
                    </div>
                    <span className="font-semibold text-sm text-gray-700">Transferencia</span>
                  </label>
                </div>

                {metodoPago === "EFECTIVO" ? (
                  <div className="flex flex-col gap-2 p-3 bg-gray-50 rounded-lg animate-fadeIn">
                    <label className="text-sm font-medium text-gray-700">
                      ¿Con cuánto vas a pagar? <span className="text-gray-400 font-normal">(Opcional)</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 font-bold">$</span>
                      <input
                        type="number"
                        placeholder="Ej: 20"
                        value={pagaCon}
                        onChange={(e) => setPagaCon(e.target.value)}
                        className="border rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-green-400 outline-none"
                      />
                    </div>
                    {pagaCon && parseFloat(pagaCon) >= parseFloat(totalFinalMostrado) && (
                      <div className="mt-1 bg-green-100 text-green-800 px-3 py-2 rounded text-sm font-semibold flex justify-between">
                        <span>Su vuelto será:</span>
                        <span>${(parseFloat(pagaCon) - parseFloat(totalFinalMostrado)).toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 animate-fadeIn">
                    {/* Alerta animada */}
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded shadow-sm animate-pulse-slow">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-yellow-800 font-medium">
                            Primero realiza la transferencia y sube el comprobante para habilitar el botón de pedido.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
                      <div className="bg-blue-50 px-4 py-2 border-b border-blue-100 flex justify-between items-center">
                        <span className="font-bold text-blue-900 text-sm">Datos Bancarios</span>
                        <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">{negocio?.banco || "Banco"}</span>
                      </div>

                      {negocio?.numeroCuenta ? (
                        <div className="p-4 space-y-3">
                          <div className="flex justify-between items-center border-b pb-2 border-gray-100">
                            <span className="text-xs text-gray-500 uppercase tracking-wider">Tipo de Cuenta</span>
                            <span className="text-sm font-medium text-gray-800">{negocio.tipoCuenta}</span>
                          </div>
                          <div className="flex justify-between items-center border-b pb-2 border-gray-100">
                            <span className="text-xs text-gray-500 uppercase tracking-wider">Número</span>
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-mono font-bold text-gray-900 tracking-wide">{negocio.numeroCuenta}</span>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(negocio.numeroCuenta);
                                  Swal.fire({
                                    icon: 'success',
                                    title: 'Cuenta copiada',
                                    toast: true,
                                    position: 'top-end',
                                    showConfirmButton: false,
                                    timer: 1500
                                  });
                                }}
                                className="text-blue-600 hover:text-blue-800 bg-blue-50 p-1.5 rounded-md active:scale-95 transition"
                                title="Copiar número"
                              >
                                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="16" width="16" xmlns="http://www.w3.org/2000/svg"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                              </button>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500 uppercase tracking-wider">Titular</span>
                            <span className="text-sm font-medium text-gray-800 text-right">{negocio.titularCuenta}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 text-center">
                          <p className="text-red-500 font-medium">⚠️ Este negocio no ha configurado sus datos bancarios.</p>
                          <p className="text-sm text-gray-500">Por favor intenta pagar en efectivo.</p>
                        </div>
                      )}
                    </div>

                    <div className="border-t pt-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Subir Foto del Comprobante
                        <span className="text-red-500 ml-1">*</span>
                      </label>
                      <label className={`w-full flex flex-col items-center px-4 py-4 bg-white text-blue-500 rounded-lg border-2 border-dashed tracking-wide uppercase cursor-pointer transition disabled:opacity-50 ${comprobanteFile ? 'border-green-500 bg-green-50' : 'border-blue-200 hover:bg-blue-50 hover:border-blue-400'}`}>
                        {comprobanteFile ? (
                          <>
                            <svg className="w-8 h-8 text-green-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                            <span className="mt-2 text-sm text-green-600 font-bold truncate max-w-[200px]">{comprobanteFile.name}</span>
                            <span className="text-xs text-gray-500 mt-1">Click para cambiar</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" /></svg>
                            <span className="mt-2 text-sm leading-normal">Seleccionar archivo</span>
                          </>
                        )}
                        <input
                          type='file'
                          className="hidden"
                          accept="image/*"
                          onChange={(e) => setComprobanteFile(e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}

            <SeleccionarUbicacion />

            {confirmada ? (
              <button
                onClick={handleCrearPedidoYWhatsapp}
                className={`btn mx-auto w-full py-3 text-lg font-bold shadow-md transition-all transform active:scale-95 mb-4 ${loadingEnvio || (metodoPago === "TRANSFERENCIA" && !comprobanteFile)
                    ? "bg-gray-400 cursor-not-allowed opacity-70"
                    : "bg-green-600 hover:bg-green-700 text-white"
                  }`}
                disabled={
                  carrito.length === 0 ||
                  enviandoPedido ||
                  loadingEnvio ||
                  (metodoPago === "TRANSFERENCIA" && !comprobanteFile)
                }
              >
                <div className="flex justify-center items-center gap-2">
                  <FaWhatsapp className="text-2xl" />
                  {loadingEnvio
                    ? "Calculando envío..."
                    : enviandoPedido
                      ? "Procesando..."
                      : metodoPago === "TRANSFERENCIA" && !comprobanteFile
                        ? "Sube el comprobante"
                        : "Hacer pedido por WhatsApp"
                  }
                </div>
              </button>
            ) : (
              <p className="text-sm text-center text-red-500 font-medium mt-2">
                ⚠️ Por favor confirma tu ubicación antes de hacer el pedido.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VistaRestaurante;

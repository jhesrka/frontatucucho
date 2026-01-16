// src/components/admin/AdminSearchStorieById.jsx
import { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import { useStorie } from "../../../../context";
import {
  FiSearch,
  FiX,
  FiClipboard,
  FiCheck,
  FiSlash,
} from "react-icons/fi";
import { MdEmail, MdPerson } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import AdminPurgeDeletedStories from "./AdminPurgeDeletedStories";

const capitalize = (s = "") =>
  String(s).charAt(0).toUpperCase() + String(s).slice(1);

export default function AdminSearchStorieById() {
  const inputRef = useRef(null);
  const {
    adminSearchStorieById,
    clearErrorAdminSearch,
    loadingAdminSearch,
    errorAdminSearch,
    storie, // del store

    adminBlockStorie,
    loadingAdminBlock,
    clearErrorAdminBlock,
    errorAdminBlock,
  } = useStorie();

  const [storieId, setStorieId] = useState("");
  const [copied, setCopied] = useState(false);

  // Errores de búsqueda
  useEffect(() => {
    if (errorAdminSearch) {
      Swal.fire({
        icon: "error",
        title: "No se pudo completar la búsqueda",
        text: errorAdminSearch,
        confirmButtonText: "Entendido",
      }).then(() => clearErrorAdminSearch && clearErrorAdminSearch());
    }
  }, [errorAdminSearch, clearErrorAdminSearch]);

  // Errores de bloqueo
  useEffect(() => {
    if (errorAdminBlock) {
      Swal.fire({
        icon: "error",
        title: "No se pudo completar la acción",
        text: errorAdminBlock,
        confirmButtonText: "Entendido",
      }).then(() => clearErrorAdminBlock && clearErrorAdminBlock());
    }
  }, [errorAdminBlock, clearErrorAdminBlock]);

  const isValidUUIDv4 = (uuid) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      String(uuid || "").trim()
    );

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setStorieId(text.trim());
      inputRef.current?.focus();
    } catch {}
  };

  const handleSearch = async () => {
    const id = storieId.trim();
    if (!id) {
      return Swal.fire({
        icon: "warning",
        title: "ID requerido",
        text: "Pega el ID de la historia para buscar.",
      });
    }
    if (!isValidUUIDv4(id)) {
      return Swal.fire({
        icon: "info",
        title: "Formato de ID inválido",
        text: "Debe ser un UUID v4 válido.",
      });
    }
    try {
      await adminSearchStorieById(id);
      Swal.fire({
        icon: "success",
        title: "Historia encontrada",
        timer: 900,
        showConfirmButton: false,
      });
    } catch {}
  };

  const handleClear = () => {
    setStorieId("");
    clearErrorAdminSearch && clearErrorAdminSearch();
    inputRef.current?.focus();
  };

  const copyId = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
      Swal.mixin({
        toast: true,
        position: "bottom-end",
        showConfirmButton: false,
        timer: 1200,
      }).fire({ icon: "success", title: "ID copiado" });
    } catch {}
  };

  const handleBlock = async () => {
    if (!storie?.id) return;

    const isBanned = storie.statusStorie === "BANNED";
    const confirmText = isBanned
      ? "La historia volverá a PUBLISHED."
      : "La historia pasará a BANNED.";

    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: isBanned ? "¿Desbloquear esta historia?" : "¿Bloquear esta historia?",
      text: confirmText,
      showCancelButton: true,
      confirmButtonText: isBanned ? "Sí, desbloquear" : "Sí, bloquear",
      cancelButtonText: "Cancelar",
    });

    if (!isConfirmed) return;

    try {
      const resp = await adminBlockStorie(storie.id);
      // Refrescar detalle (opcional)
      await adminSearchStorieById(storie.id);
      Swal.fire({
        icon: "success",
        title: resp?.status === "BANNED" ? "Historia bloqueada" : "Historia desbloqueada",
        timer: 1000,
        showConfirmButton: false,
      });
    } catch {}
  };

  const StatusBadge = ({ status }) => {
    const map = {
      PUBLISHED: "btn bg-blue-600",
      DELETED: "btn bg-red-600",
      HIDDEN: "btn bg-blue-500",
      BANNED: "btn bg-slate-600",
    };
    const cls = map[status] || "bg-slate-50 text-slate-700 border-slate-200";
    return <span className={`text-xs ${cls}`}>{status}</span>;
    };

  const InfoRow = ({ label, value }) => (
    <div className="btn bg-slate-50 py-0">
      <strong className="text-slate-700">{label}: </strong>
      <span className="text-slate-800">{value || "—"}</span>
    </div>
  );

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      <div className="flex justify-end">
        <AdminPurgeDeletedStories />
      </div>

      {/* Encabezado */}
      <div className="mb-4 text-center">
        <h1 className="text-xl font-semibold text-white/90">Gestión de Historias</h1>
      </div>

      {/* Barra de búsqueda */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            className="input text-blue-950"
            placeholder="Pega el ID de la historia"
            value={storieId}
            onChange={(e) => setStorieId(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && !loadingAdminSearch && handleSearch()
            }
            disabled={loadingAdminSearch}
          />
        </div>
        <button
          onClick={handlePaste}
          disabled={loadingAdminSearch}
          className="btn bg-green-600"
        >
          Pegar
        </button>
        <button
          onClick={handleSearch}
          disabled={loadingAdminSearch}
          className="btn"
        >
          {loadingAdminSearch ? "Buscando…" : "Buscar"}
        </button>
        <button
          onClick={handleClear}
          disabled={loadingAdminSearch || !storieId}
          className="btn-eliminar"
          title="Limpiar"
        >
          <FiX />
        </button>
      </div>

      {/* Empty */}
      {!loadingAdminSearch && !storie && (
        <div className="mt-8 text-center text-white/60">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 border border-white/15 mb-3">
            <FiSearch className="text-white/70" />
          </div>
          <p className="text-sm">Busca una historia por su ID para ver el detalle.</p>
        </div>
      )}

      {/* Card */}
      {!loadingAdminSearch && storie && (
        <div className="mt-6 bg-white rounded-xl border border-slate-800 overflow-hidden">
          {/* Usuario */}
          <div className="p-4 border-b-2 border-b-gray-100">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center justify-center gap-2 text-xl ">
              <MdPerson className="w-6 h-6 text-purple-800" /> Información del Usuario
            </h3>
            <div className="flex flex-col md:flex-row md:items-center md:justify-evenly gap-4">
              <div className="flex items-center gap-3">
                {storie?.user?.photoperfil && (
                  <img
                    src={storie.user.photoperfil}
                    alt="perfil"
                    className="w-12 h-12 rounded-full object-cover ring-1 ring-slate-200"
                  />
                )}
                <div className="text-md">
                  <p className="font-medium text-slate-800">
                    {capitalize(storie?.user?.name)} {capitalize(storie?.user?.surname)}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex flex-col items-center justify-start">
                  <p className="text-xs text-gray-500">Correo electrónico</p>
                  <div className="flex items-center gap-2">
                    <MdEmail className="text-blue-800 flex-shrink-0" />
                    <a
                      href={`mailto:${storie.user?.email}`}
                      className="text-sm font-medium text-blue-800 hover:underline"
                    >
                      {storie.user?.email}
                    </a>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-start">
                  <p className="text-xs text-gray-500">WhatsApp</p>
                  <div className="flex items-center gap-2">
                    <FaWhatsapp className="text-green-600 flex-shrink-0" />
                    <a
                      href={`https://wa.me/${storie.user?.whatsapp
                        ?.replace(/[^0-9]/g, "")
                        ?.replace(/^0/, "593")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-green-600 hover:underline"
                    >
                      {storie.user?.whatsapp}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Historia */}
          <div className="p-5">
            <h3 className="font-semibold text-slate-800 mb-3 text-center text-xl">
              Detalle de la Historia
            </h3>
            <div className="flex items-center justify-center gap-4">
              <StatusBadge status={storie.statusStorie} />
            </div>

            <div className="flex justify-center mt-4 text-blue-950 gap-3">
              <span>
                <strong>ID:</strong> {storie.id}
              </span>
              <button
                onClick={() => copyId(storie.id)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 hover:bg-slate-50"
                title="Copiar ID"
              >
                {copied ? <FiCheck /> : <FiClipboard />} Copiar
              </button>
            </div>

            <div className="flex flex-wrap gap-2 justify-center mt-4">
              <InfoRow
                label="Creado"
                value={
                  storie.createdAt ? new Date(storie.createdAt).toLocaleString() : "—"
                }
              />
              <InfoRow
                label="Expira"
                value={
                  storie.expires_at ? new Date(storie.expires_at).toLocaleString() : "—"
                }
              />
            </div>

            {storie.description && (
              <div className="min-w-0 text-center mt-4 px-2">
                <p className="text-slate-800 leading-relaxed">{storie.description}</p>
              </div>
            )}

            {storie.imgstorie && (
              <div className="mt-5">
                <h4 className="font-semibold text-slate-800 mb-2">Imagen</h4>
                <div className="rounded-xl overflow-hidden ring-1 ring-slate-200">
                  <img
                    src={storie.imgstorie}
                    alt="storie"
                    className="w-full max-h-[25vh] object-contain bg-slate-50"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer acciones */}
          <div className="bg-slate-50 border-t px-5 py-3 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={handleBlock}
              disabled={loadingAdminBlock}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition btn-eliminar"
            >
              {loadingAdminBlock ? (
                <>
                  <span className="inline-block w-4 h-4 mr-1 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  Procesando…
                </>
              ) : (
                <>
                  <FiSlash />
                  {storie?.statusStorie === "BANNED" ? "Desbloquear" : "Bloquear"}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

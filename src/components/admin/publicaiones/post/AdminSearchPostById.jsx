// src/components/admin/AdminSearchPostById.jsx
import { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import { usePost } from "../../../../context";
import {
  FiSearch,
  FiX,
  FiClipboard,
  FiCheck,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
  FiSlash,
} from "react-icons/fi";
import { capitalize, CreatingPostAnimated } from "../../../../utils";
import { MdEmail, MdPerson } from "react-icons/md";
import { FaWhatsapp } from "react-icons/fa";
import AdminPurgeDeletedPosts from "./AdminPurgeDeletedPosts";

export default function AdminSearchPostById() {
  const inputRef = useRef(null);
  const {
    adminSearchPostById,
    clearErrorAdminSearch,
    loadingAdminSearch,
    errorAdminSearch,
    post,

    adminBlockPost,
    loadingAdminBlock,
    clearErrorAdminBlock,
    errorAdminBlock,
  } = usePost();

  const [postId, setPostId] = useState("");
  const [copied, setCopied] = useState(false);

  // Visor de imágenes
  const [viewerOpen, setViewerOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Errores
  useEffect(() => {
    if (errorAdminSearch) {
      Swal.fire({
        icon: "error",
        title: "No se pudo completar la búsqueda",
        text: errorAdminSearch,
        confirmButtonText: "Entendido",
      }).then(() => clearErrorAdminSearch());
    }
  }, [errorAdminSearch, clearErrorAdminSearch]);

  useEffect(() => {
    if (errorAdminBlock) {
      Swal.fire({
        icon: "error",
        title: "No se pudo completar la acción",
        text: errorAdminBlock,
        confirmButtonText: "Entendido",
      }).then(() => clearErrorAdminBlock());
    }
  }, [errorAdminBlock, clearErrorAdminBlock]);

  // Atajos de teclado en visor
  useEffect(() => {
    const onKey = (e) => {
      if (!viewerOpen) return;
      if (e.key === "Escape") setViewerOpen(false);
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewerOpen]);

  // Utils
  const isValidUUIDv4 = (uuid) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      String(uuid || "").trim()
    );

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setPostId(text.trim());
      inputRef.current?.focus();
    } catch {}
  };

  const handleSearch = async () => {
    const id = postId.trim();
    if (!id) {
      return Swal.fire({
        icon: "warning",
        title: "ID requerido",
        text: "Pega el ID del post para buscar.",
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
      await adminSearchPostById(id);
      Swal.fire({
        icon: "success",
        title: "Post encontrado",
        timer: 900,
        showConfirmButton: false,
      });
    } catch {}
  };

  const handleClear = () => {
    setPostId("");
    clearErrorAdminSearch();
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

  const openViewer = (start = 0) => {
    setCurrentIndex(start);
    setViewerOpen(true);
  };
  const nextImage = () => {
    if (post?.imgpost?.length)
      setCurrentIndex((i) => (i + 1) % post.imgpost.length);
  };
  const prevImage = () => {
    if (post?.imgpost?.length)
      setCurrentIndex(
        (i) => (i - 1 + post.imgpost.length) % post.imgpost.length
      );
  };

  // Toggle bloquear / desbloquear
  const handleBlock = async () => {
    if (!post?.id) return;

    const isBlocked = post.statusPost === "BLOQUEADO";
    const confirmText = isBlocked
      ? "El post volverá a PUBLICADO."
      : "El post pasará a BLOQUEADO.";

    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: isBlocked ? "¿Desbloquear este post?" : "¿Bloquear este post?",
      text: confirmText,
      showCancelButton: true,
      confirmButtonText: isBlocked ? "Sí, desbloquear" : "Sí, bloquear",
      cancelButtonText: "Cancelar",
    });

    if (!isConfirmed) return;

    try {
      const resp = await adminBlockPost(post.id); // toggle en backend
      // Opcional: ya actualizamos store; si quieres asegurarte de traer del backend:
      await adminSearchPostById(post.id);

      Swal.fire({
        icon: "success",
        title:
          resp?.action === "unblock" ? "Post desbloqueado" : "Post bloqueado",
        timer: 1000,
        showConfirmButton: false,
      });
    } catch {
      // error ya manejado por useEffect
    }
  };

  // Subcomponentes
  const StatusBadge = ({ status }) => {
    const map = {
      PUBLICADO: "btn bg-blue-600",
      ELIMINADO: "btn bg-red-600",
      OCULTO: "btn bg-blue-500",
      BLOQUEADO: "btn bg-slate-600",
    };
    const cls = map[status] || "bg-slate-50 text-slate-700 border-slate-200";
    return <span className={`text-xs ${cls}`}>{status}</span>;
  };

  const TypeBadge = ({ paid }) => (
    <span
      className={`px-2 py-1 ${
        paid
          ? "btn bg-purple-800 text-purple-100"
          : "btn bg-green-600 text-green-50"
      }`}
    >
      {paid ? "Pagado" : "Gratuito"}
    </span>
  );

  const ActionButton = ({
    children,
    onClick,
    tone = "slate",
    disabled = false,
  }) => {
    const tones = {
      slate: "border-slate-200 text-slate-700 hover:bg-slate-50",
      green: "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
      blue: "border-sky-200 text-sky-700 hover:bg-sky-50",
      amber: "border-amber-200 text-amber-700 hover:bg-amber-50",
      red: "btn-eliminar",
    };
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition ${
          tones[tone]
        } ${disabled ? "opacity-60 pointer-events-none" : ""}`}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      <div>
        <AdminPurgeDeletedPosts />
      </div>
      {/* Encabezado de página */}
      <div className="mb-4 text-center">
        <h1 className="text-xl font-semibold text-white/90">Gestión de Post</h1>
      </div>

      {/* Barra de búsqueda */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            className="input text-blue-950"
            placeholder="Pega el ID del post"
            value={postId}
            onChange={(e) => setPostId(e.target.value)}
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
          disabled={loadingAdminSearch || !postId}
          className="btn-eliminar "
          title="Limpiar"
        >
          <FiX />
        </button>
      </div>

      {/* Skeleton */}
      {loadingAdminSearch && (
        <CreatingPostAnimated message="Cargando Post" textColor="text-white" />
      )}

      {/* Empty */}
      {!loadingAdminSearch && !post && (
        <div className="mt-8 text-center text-white/60">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 border border-white/15 mb-3">
            <FiSearch className="text-white/70" />
          </div>
          <p className="text-sm">
            Busca un post por su ID para ver el detalle.
          </p>
        </div>
      )}

      {/* Tarjeta */}
      {!loadingAdminSearch && post && (
        <div className="mt-6 bg-white rounded-xl border border-slate-800 overflow-hidden ">
          {/* Sección: Información del Usuario */}
          <div className=" p-4 border-b-2 border-b-gray-100">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center justify-center gap-2 text-xl ">
              <MdPerson className="w-6 h-6 text-purple-800" /> Información del
              Usuario
            </h3>
            <div className="flex flex-col md:flex-row md:items-center md:justify-evenly gap-4">
              <div className="flex items-center gap-3">
                {post?.user?.photoperfil && (
                  <img
                    src={post.user.photoperfil}
                    alt="perfil"
                    className="w-12 h-12 rounded-full object-cover ring-1 ring-slate-200"
                  />
                )}
                <div className="text-md">
                  <p className="font-medium text-slate-800">
                    {capitalize(post?.user?.name)}{" "}
                    {capitalize(post?.user?.surname)}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex flex-col items-center justify-start">
                  <p className="text-xs text-gray-500">Correo electrónico</p>
                  <div className="flex items-center gap-2">
                    <MdEmail className="text-blue-800 flex-shrink-0" />
                    <a
                      href={`mailto:${post.user?.email}`}
                      className="text-sm font-medium text-blue-800 hover:underline"
                    >
                      {post.user?.email}
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex flex-col items-center justify-start">
                  <p className="text-xs text-gray-500">WhatsApp</p>
                  <div className="flex items-center gap-2">
                    <FaWhatsapp className="text-green-600 flex-shrink-0" />
                    <a
                      href={`https://wa.me/${post.user?.whatsapp
                        ?.replace(/[^0-9]/g, "")
                        ?.replace(/^0/, "593")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-green-600 hover:underline"
                    >
                      {post.user?.whatsapp}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sección: Información del Post */}
          <div className="p-5">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center justify-center gap-2 text-xl ">
              <MdPerson className="w-6 h-6 text-emerald-800" /> Información del
              Post
            </h3>
            <div className=" flex items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                <StatusBadge status={post.statusPost} />
                <TypeBadge paid={post.isPaid} />
              </div>
              <div className="flex items-center gap-3 btn bg-slate-50 py-0">
                <p className=" text-green-700 font-bold">Likes</p>
                <p className="text-lg font-bold text-green-600">
                  {post.totalLikes ?? 0}
                </p>
              </div>
            </div>
            <div className="flex justify-evenly mt-4">
              <div className="btn max-w-max">
                <span>
                  <strong>Creado:</strong>{" "}
                  {post.createdAt
                    ? new Date(post.createdAt).toLocaleString()
                    : "—"}
                </span>
                {post.expiresAt && (
                  <span>
                    <strong>Expira:</strong>{" "}
                    {new Date(post.expiresAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
            <div className="flex justify-center mt-4 text-blue-950 gap-3">
              <span>
                <strong>ID:</strong> {post.id}
              </span>
              <button
                onClick={() => copyId(post.id)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 hover:bg-slate-50"
                title="Copiar ID"
              >
                {copied ? <FiCheck /> : <FiClipboard />} Copiar
              </button>
            </div>

            <div className="min-w-0 text-center mt-2 px-2">
              <h2 className="text-lg font-semibold leading-tight text-slate-900 break-words">
                {post.title || "—"}
              </h2>
              {post.subtitle && (
                <p className="text-sm text-slate-600 mt-0.5">{post.subtitle}</p>
              )}

              {post.content && (
                <p className="mt-3 text-slate-800 leading-relaxed">
                  {post.content}
                </p>
              )}
            </div>

            {/* Galería de imágenes */}
            {!!post.imgpost?.length && (
              <div className="mt-5">
                <div className="flex items-center gap-2 mb-2">
                  <FiEye className="text-slate-500" />
                  <h4 className="font-semibold text-slate-800">
                    Imágenes publicadas
                  </h4>
                  <span className="text-xs text-slate-500">
                    ({post.imgpost.length})
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {post.imgpost.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => openViewer(i)}
                      className="group relative rounded-xl overflow-hidden ring-1 ring-slate-200 focus:outline-none"
                      title="Ver imagen"
                    >
                      <img
                        src={url}
                        alt={`img-${i}`}
                        className="w-full h-40 object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer: Botón de acción (toggle bloquear/desbloquear) */}
          <div className="bg-slate-50 border-t px-5 py-3 flex flex-wrap items-center justify-center gap-2">
            <ActionButton
              tone="red"
              onClick={handleBlock}
              disabled={loadingAdminBlock}
            >
              {loadingAdminBlock ? (
                <>
                  <span className="inline-block w-4 h-4 mr-1 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  Procesando…
                </>
              ) : (
                <>
                  <FiSlash />{" "}
                  {post?.statusPost === "BLOQUEADO"
                    ? "Desbloquear"
                    : "Bloquear"}
                </>
              )}
            </ActionButton>
          </div>
        </div>
      )}

      {/* VISOR DE IMÁGENES */}
      {viewerOpen && post?.imgpost?.length > 0 && (
        <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <button
            onClick={() => setViewerOpen(false)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            title="Cerrar"
          >
            <FiX />
          </button>
          <button
            onClick={prevImage}
            className="absolute left-4 md:left-8 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            title="Anterior"
          >
            <FiChevronLeft />
          </button>
          <img
            src={post.imgpost[currentIndex]}
            alt={`viewer-${currentIndex}`}
            className="max-h:[80vh] max-h-[80vh] max-w-[90vw] rounded-xl shadow-2xl ring-1 ring-white/10 object-contain"
          />
          <button
            onClick={nextImage}
            className="absolute right-4 md:right-8 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            title="Siguiente"
          >
            <FiChevronRight />
          </button>
          <div className="absolute bottom-4 text-white/80 text-sm">
            {currentIndex + 1} / {post.imgpost.length}
          </div>
        </div>
      )}
    </div>
  );
}

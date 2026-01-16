import { capitalize } from "../../../utils";

function Storie({ storie, onOpen }) {
  // --- Copy ID Logic ---
  const copyStorieIdSilently = () => {
    try {
      if (storie?.id && navigator?.clipboard) navigator.clipboard.writeText(storie.id);
    } catch { }
  };

  return (
    <>
      {/* --- THUMBNAIL CARD --- */}
      <div className="flex px-2 select-none">
        <div className="relative w-28 h-48 sm:w-32 sm:h-52 md:w-40 md:h-64 lg:w-52 lg:h-72 rounded-xl overflow-hidden bg-gray-200 flex-shrink-0 shadow-md group">
          <img
            src={storie?.imgstorie || "/user.webp"}
            onError={(e) => (e.currentTarget.src = "/user.webp")}
            alt="storie"
            className="w-full h-full object-cover cursor-pointer transition-transform duration-500 group-hover:scale-105"
            onClick={onOpen}
          />
          {/* Avatar overlay on thumbnail */}
          <div className="absolute top-2 left-2 ring-2 ring-blue-500 rounded-full">
            <div className="w-10 h-10 rounded-full bg-white overflow-hidden">
              <img
                src={storie?.user?.photoperfil || "/user.webp"}
                onError={(e) => (e.currentTarget.src = "/user.webp")}
                alt="avatar"
                className="w-full h-full object-cover cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  copyStorieIdSilently();
                }}
              />
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2 pt-10">
            <p className="text-white text-sm font-bold truncate">
              {capitalize(storie?.user?.name || "")} {capitalize(storie?.user?.surname || "")}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Storie;

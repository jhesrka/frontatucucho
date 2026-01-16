import { Link } from "react-router";

function NavbarIcons() {
  return (
    <div className="flex gap-8">
      <Link to="/">
        <img className="w-10" src="/iconohomes.png" alt="Inicio" />
      </Link>
      <Link to="/negocios">
        <img className="w-10" src="/iconobussiness.png" alt="Negocios" />
      </Link>
    </div>
  );
}

export default NavbarIcons;

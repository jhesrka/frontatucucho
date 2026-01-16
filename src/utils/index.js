export { capitalize } from "./textUtils";
export { default as CreatingPostAnimated } from "./CreatingPostAnimated";
export { default as Spinner } from "./Spinner";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";


export const cn = (...styles) => {
  return twMerge(clsx(styles));
};

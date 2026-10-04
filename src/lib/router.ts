import { useEffect, useState } from "react";
export function currentRoute() {
  return location.hash.slice(1) || "/";
}
export function go(path: string) {
  location.hash = path;
}
export function useRoute() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const update = () => setRoute(currentRoute());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return route;
}

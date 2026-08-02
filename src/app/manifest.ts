import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "12 стульев — кафе-хинкальная",
    short_name: "12 стульев",
    description: "Меню, самовывоз и заказы кафе-хинкальной «12 стульев».",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0b0e0c",
    theme_color: "#0b0e0c",
    lang: "ru",
    categories: ["food", "restaurant", "shopping"],
    icons: [
      {
        src: "/icons/twelve-chairs-icon.png",
        sizes: "1408x1408",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

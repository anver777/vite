export default function manifest() {
  return {
    name: "12 стульев — кафе-хинкальная",
    short_name: "12 стульев",
    description: "Меню, самовывоз и заказы кафе-хинкальной «12 стульев».",
    start_url: "/?source=pwa",
    id: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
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
      {
        src: "/icons/twelve-chairs-icon.png",
        sizes: "1408x1408",
        type: "image/png",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Меню",
        short_name: "Меню",
        description: "Открыть меню по категориям",
        url: "/?shortcut=menu",
        icons: [{ src: "/icons/twelve-chairs-icon.png", sizes: "1408x1408" }],
      },
      {
        name: "Корзина",
        short_name: "Корзина",
        description: "Открыть корзину заказа",
        url: "/?shortcut=cart",
        icons: [{ src: "/icons/twelve-chairs-icon.png", sizes: "1408x1408" }],
      },
    ],
  };
}

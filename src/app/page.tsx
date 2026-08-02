"use client";

import {
  ChevronRight,
  Clock3,
  Download,
  Heart,
  Home,
  MapPin,
  Menu,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

type CategoryId =
  | "all"
  | "khinkali"
  | "salads"
  | "cold"
  | "hot-snacks"
  | "fish"
  | "main"
  | "grill"
  | "soups"
  | "sides"
  | "bakery"
  | "sauces"
  | "beer-snacks"
  | "drinks"
  | "desserts";
type View = "home" | "menu" | "favorites";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Dish = {
  id: string;
  name: string;
  description: string;
  price: number;
  portion: string;
  category: Exclude<CategoryId, "all">;
  tag?: string;
  accent: "lime" | "orange" | "red" | "cream" | "violet" | "green";
};

type CartItem = Dish & { quantity: number };

const categories: { id: CategoryId; label: string; icon: string }[] = [
  { id: "all", label: "Всё меню", icon: "✦" },
  { id: "khinkali", label: "Хинкали", icon: "◒" },
  { id: "salads", label: "Салаты", icon: "◌" },
  { id: "cold", label: "Холодные закуски", icon: "◇" },
  { id: "hot-snacks", label: "Горячие закуски", icon: "◉" },
  { id: "fish", label: "Рыбные блюда", icon: "≈" },
  { id: "main", label: "Основные блюда", icon: "◍" },
  { id: "grill", label: "Блюда на мангале", icon: "♨" },
  { id: "soups", label: "Супы", icon: "◔" },
  { id: "sides", label: "Гарниры", icon: "◫" },
  { id: "bakery", label: "Выпечка", icon: "◐" },
  { id: "sauces", label: "Соусы", icon: "·" },
  { id: "beer-snacks", label: "Закуски к пиву", icon: "◈" },
  { id: "drinks", label: "Напитки", icon: "◊" },
  { id: "desserts", label: "Десерты", icon: "✧" },
];

const dishes: Dish[] = [
  { id: "khinkali-classic", name: "Хинкали классические", description: "Свинина, говядина и насыщенный бульон внутри.", price: 100, portion: "1 шт", category: "khinkali", tag: "ХИТ", accent: "lime" },
  { id: "khinkali-lamb", name: "Хинкали из баранины", description: "Ароматная баранина с грузинскими специями.", price: 100, portion: "1 шт", category: "khinkali", accent: "red" },
  { id: "khinkali-cheese", name: "Хинкали с сыром", description: "Нежный имеретинский сыр и тонкое тесто ручной лепки.", price: 90, portion: "1 шт", category: "khinkali", accent: "cream" },
  { id: "khinkali-mushrooms", name: "Хинкали с грибами", description: "Шампиньоны, ароматное масло и зелень.", price: 90, portion: "1 шт", category: "khinkali", accent: "orange" },
  { id: "podzharka", name: "Поджарка", description: "Хрустящая поджарка к хинкали.", price: 20, portion: "1 шт", category: "khinkali", accent: "violet" },

  { id: "caesar-chicken", name: "Цезарь с курицей", description: "Салат айсберг, соус «Цезарь», пармезан и гренки.", price: 580, portion: "200 г", category: "salads", accent: "lime" },
  { id: "caesar-shrimp", name: "Цезарь с креветками", description: "Тигровые креветки, айсберг, пармезан и гренки.", price: 650, portion: "200 г", category: "salads", accent: "orange" },
  { id: "caesar-salmon", name: "Цезарь с сёмгой", description: "Слабосолёная сёмга, айсберг, пармезан и гренки.", price: 680, portion: "200 г", category: "salads", accent: "red" },
  { id: "tbilisi-salad", name: "Салат «Тбилиси»", description: "Говядина, красная фасоль, грецкий орех и зелень.", price: 620, portion: "200 г", category: "salads", tag: "ФИРМЕННЫЙ", accent: "violet" },
  { id: "georgian-vegetables", name: "Салат «Овощной по-грузински»", description: "Огурцы, помидоры, лук, зелень, масло и уксус.", price: 550, portion: "200 г", category: "salads", accent: "green" },
  { id: "vegetables-nuts", name: "Овощной по-грузински с орехами", description: "Овощи, зелень, мацони, уксус и грецкий орех.", price: 580, portion: "200 г", category: "salads", accent: "cream" },
  { id: "greek-salad", name: "Салат «Греческий»", description: "Овощи, маслины, оливковое масло и сыр фета.", price: 550, portion: "200 г", category: "salads", accent: "lime" },
  { id: "signature-salad", name: "Салат «Фирменный»", description: "Бекон, куриная грудка, язык, шампиньоны и пармезан.", price: 680, portion: "250 г", category: "salads", accent: "violet" },
  { id: "aragvi-salad", name: "Салат Арагви", description: "Авторский салат кафе «12 стульев».", price: 450, portion: "200 г", category: "salads", accent: "green" },
  { id: "mangal-salad", name: "Мангал салат", description: "Овощи с ароматом настоящего мангала.", price: 480, portion: "200 г", category: "salads", accent: "orange" },
  { id: "crispy-eggplant", name: "Салат «Хрустящий баклажан»", description: "Баклажан в панировке с пикантным соусом.", price: 650, portion: "200 г", category: "salads", accent: "orange" },

  { id: "pkhali-plate", name: "Ассорти пхали", description: "Шпинат, свёкла, фасоль и грецкий орех.", price: 800, portion: "400 г", category: "cold", accent: "green" },
  { id: "eggplant-nuts", name: "Баклажаны с орехами", description: "Рулетики из баклажана с ореховой начинкой.", price: 450, portion: "150 г", category: "cold", accent: "violet" },
  { id: "caprese", name: "Капрезе", description: "Томаты, мягкий сыр и оливковое масло.", price: 620, portion: "200 г", category: "cold", accent: "red" },
  { id: "satsivi", name: "Сациви из курицы", description: "Нежная курица в традиционном ореховом соусе.", price: 500, portion: "250 г", category: "cold", accent: "cream" },
  { id: "cheese-plate", name: "Ассорти грузинских сыров", description: "Сулугуни, имеретинский сыр и сезонные дополнения.", price: 1100, portion: "500 г", category: "cold", accent: "cream" },
  { id: "salted-salmon", name: "Сёмга слабосолёная", description: "Нежная сёмга собственной засолки.", price: 680, portion: "150 г", category: "cold", accent: "orange" },

  { id: "kuchmachi", name: "Куч-мачи", description: "Мелкий ливер с зеленью, луком и гранатом.", price: 520, portion: "200 г", category: "hot-snacks", accent: "red" },
  { id: "dolma", name: "Долма", description: "Мясной фарш с рисом, завернутый в виноградные листья.", price: 550, portion: "200 г", category: "hot-snacks", accent: "green" },
  { id: "lobio", name: "Лобио", description: "Фасоль с луком и зеленью.", price: 400, portion: "300 г", category: "hot-snacks", accent: "lime" },
  { id: "sulguni-tomatoes", name: "Сулугуни жареный с помидорами", description: "Сыр сулугуни с сочными томатами.", price: 450, portion: "200 г", category: "hot-snacks", accent: "cream" },
  { id: "mushrooms-cheese", name: "Грибы запечённые с сыром", description: "Шампиньоны под сырной корочкой.", price: 550, portion: "200 г", category: "hot-snacks", accent: "orange" },
  { id: "shrimp-keci", name: "Креветки жареные на кеци", description: "Креветки, кинза, чеснок и белое вино.", price: 800, portion: "200 г", category: "hot-snacks", accent: "violet" },

  { id: "dorado", name: "Дорадо на мангале", description: "Целая рыба, приготовленная на открытом огне.", price: 1050, portion: "1 шт", category: "fish", tag: "НА УГЛЯХ", accent: "lime" },
  { id: "seabass", name: "Сибас на мангале", description: "Нежный сибас с ароматом углей.", price: 1050, portion: "1 шт", category: "fish", accent: "green" },
  { id: "trout", name: "Форель на мангале", description: "Форель с пряностями и лимоном.", price: 1000, portion: "1 шт", category: "fish", accent: "orange" },
  { id: "salmon-steak", name: "Стейк из сёмги", description: "Стейк из сёмги, приготовленный на мангале.", price: 1150, portion: "1 шт", category: "fish", accent: "red" },

  { id: "ojakhuri-pork", name: "Оджахури свинина", description: "Жареная свинина с картофелем, луком и приправами.", price: 620, portion: "350 г", category: "main", accent: "orange" },
  { id: "ojakhuri-lamb", name: "Оджахури баранина", description: "Жареная баранина с картофелем, луком и приправами.", price: 650, portion: "350 г", category: "main", accent: "red" },
  { id: "chashushuli-veal", name: "Чашушули из телятины", description: "Телятина, свежие помидоры и зелень.", price: 620, portion: "200 г", category: "main", accent: "violet" },
  { id: "chakhokhbili", name: "Чахохбили из курицы", description: "Куриное мясо, свежие томаты, зелень и приправы.", price: 580, portion: "200 г", category: "main", tag: "РЕКОМЕНДУЕМ", accent: "red" },
  { id: "chkmeruli", name: "Чкмерули", description: "Цыплёнок в фирменном сливочно-чесночном соусе.", price: 900, portion: "1 шт", category: "main", accent: "cream" },
  { id: "chicken-georgian", name: "Цыплёнок по-грузински", description: "Золотистый цыплёнок с ароматными специями.", price: 750, portion: "1 шт", category: "main", accent: "lime" },
  { id: "carbonara", name: "Спагетти карбонара", description: "Паста, сыр, бекон и сливки.", price: 550, portion: "200 г", category: "main", accent: "cream" },
  { id: "chashushuli-mushrooms", name: "Чашушули с грибами", description: "Грибы, сыр и сливки.", price: 580, portion: "200 г", category: "main", accent: "green" },
  { id: "caucasian-meat", name: "Мясо по-кавказски", description: "Сочное мясо с ароматными травами.", price: 650, portion: "200 г", category: "main", accent: "orange" },
  { id: "mushroom-julienne", name: "Жульен грибной", description: "Нежный жульен с грибами и сыром.", price: 300, portion: "2 шт", category: "main", accent: "cream" },

  { id: "pork-neck", name: "Шашлык из свиной шейки", description: "Сочный маринованный шашлык на углях.", price: 650, portion: "200 г", category: "grill", tag: "НА УГЛЯХ", accent: "red" },
  { id: "pork-loin", name: "Шашлык из свиной корейки", description: "Нежный шашлык из свиной корейки.", price: 620, portion: "200 г", category: "grill", accent: "orange" },
  { id: "pork-ribs", name: "Свиные ребра на углях", description: "Румяная корочка и фирменный маринад.", price: 620, portion: "200 г", category: "grill", accent: "lime" },
  { id: "lamb-kebab", name: "Шашлык из баранины", description: "Сочный шашлык из баранины.", price: 690, portion: "200 г", category: "grill", accent: "violet" },
  { id: "lamb-loin", name: "Шашлык корейка баранина", description: "Нежная корейка из баранины.", price: 950, portion: "200 г", category: "grill", accent: "red" },
  { id: "lamb-ribs", name: "Шашлык ребра баранина", description: "Ребрышки баранины на углях.", price: 650, portion: "200 г", category: "grill", accent: "cream" },
  { id: "chicken-kebab", name: "Шашлык из курицы", description: "Нежное куриное филе, специи и зелень.", price: 520, portion: "200 г", category: "grill", accent: "lime" },
  { id: "veal-kebab", name: "Люля-кебаб из телятины", description: "Сочный кебаб из телятины.", price: 690, portion: "200 г", category: "grill", accent: "orange" },
  { id: "lamb-kebab-2", name: "Люля-кебаб из баранины", description: "Сочный кебаб из рубленой баранины.", price: 690, portion: "200 г", category: "grill", accent: "violet" },
  { id: "chicken-kebab-2", name: "Люля-кебаб из курицы", description: "Нежное куриное филе и специи.", price: 580, portion: "200 г", category: "grill", accent: "green" },
  { id: "potato-bacon", name: "Шашлык из картофеля с салом", description: "Картофель с ароматным салом.", price: 400, portion: "400 г", category: "grill", accent: "cream" },
  { id: "potato-kurdjuk", name: "Шашлык из картофеля с курдюком", description: "Картофель с курдючным жиром.", price: 400, portion: "400 г", category: "grill", accent: "lime" },
  { id: "lamb-small", name: "Шашлык из баранины (малая порция)", description: "Маленькая порция баранины.", price: 350, portion: "150 г", category: "grill", accent: "red" },
  { id: "vegetables-grill", name: "Овощи на мангале", description: "Баклажаны, перец и помидоры.", price: 750, portion: "300 г", category: "grill", accent: "green" },
  { id: "assorti-grill", name: "Шашлык ассорти", description: "Большой набор шашлыков.", price: 5500, portion: "1 порция", category: "grill", accent: "violet" },

  { id: "kharcho", name: "Харчо", description: "Наваристый суп с говядиной, рисом и специями.", price: 450, portion: "300 г", category: "soups", accent: "red" },
  { id: "solyanka", name: "Солянка", description: "Густой мясной суп с маслинами и лимоном.", price: 450, portion: "350 г", category: "soups", accent: "orange" },
  { id: "borsch", name: "Борщ", description: "Домашний борщ по классическому рецепту.", price: 380, portion: "300 г", category: "soups", accent: "violet" },
  { id: "noodle-soup", name: "Суп лапша по-домашнему", description: "Куриный бульон с домашней лапшой.", price: 450, portion: "250 г", category: "soups", accent: "cream" },
  { id: "mushroom-cream", name: "Крем-суп из шампиньонов", description: "Нежный крем-суп из грибов.", price: 500, portion: "300 г", category: "soups", accent: "green" },

  { id: "village-potatoes", name: "Картофель по-деревенски", description: "Запечённые дольки картофеля со специями.", price: 300, portion: "200 г", category: "sides", accent: "orange" },
  { id: "home-potatoes", name: "Картофель по-домашнему", description: "Домашний картофель с луком.", price: 300, portion: "200 г", category: "sides", accent: "lime" },
  { id: "boiled-potatoes", name: "Картофель отварной", description: "Нежный отварной картофель.", price: 250, portion: "200 г", category: "sides", accent: "cream" },
  { id: "fries", name: "Картофель фри", description: "Хрустящий картофель фри.", price: 320, portion: "200 г", category: "sides", accent: "red" },
  { id: "mushroom-potatoes", name: "Картофель с грибами", description: "Обжаренный картофель с грибами.", price: 380, portion: "300 г", category: "sides", accent: "cream" },
  { id: "mexican-potatoes", name: "Картошка с мексиканским соусом", description: "Картофель с ярким пряным соусом.", price: 350, portion: "300 г", category: "sides", accent: "orange" },

  { id: "khachapuri-megrelian", name: "Хачапури по-мегрельски", description: "Закрытая лепёшка с двумя слоями сыра.", price: 650, portion: "500 г", category: "bakery", tag: "ЛЮБИМОЕ", accent: "orange" },
  { id: "khachapuri-imeretian", name: "Хачапури по-имеретински", description: "Закрытая лепёшка с одним слоем сыра.", price: 600, portion: "450 г", category: "bakery", accent: "cream" },
  { id: "khachapuri-adygei", name: "Хачапури по-аджарски", description: "Открытая лепёшка с сыром и яйцом.", price: 580, portion: "400 г", category: "bakery", accent: "lime" },
  { id: "khachapuri-spinach", name: "Хачапури со шпинатом и сыром", description: "Лепёшка с сыром и шпинатом.", price: 600, portion: "400 г", category: "bakery", accent: "green" },
  { id: "lobiani", name: "Лобиани", description: "Лепёшка с фасолью.", price: 500, portion: "400 г", category: "bakery", accent: "violet" },
  { id: "kubdari", name: "Кубдари", description: "Пирог с мясом.", price: 680, portion: "500 г", category: "bakery", accent: "red" },
  { id: "mchadi", name: "Мчади", description: "Кукурузные лепёшки.", price: 200, portion: "2 шт / 150 г", category: "bakery", accent: "cream" },
  { id: "lavash", name: "Лаваш", description: "Тонкий армянский лаваш.", price: 100, portion: "1 шт", category: "bakery", accent: "lime" },

  { id: "tkemali", name: "Ткемали", description: "Классический грузинский сливовый соус.", price: 100, portion: "70 г", category: "sauces", accent: "green" },
  { id: "satsebeli", name: "Сацебели", description: "Томатный соус с пряными травами.", price: 100, portion: "70 г", category: "sauces", accent: "red" },
  { id: "adjika", name: "Аджика", description: "Острый домашний соус.", price: 100, portion: "70 г", category: "sauces", accent: "orange" },
  { id: "horseradish", name: "Хрен", description: "Острый хрен к мясу.", price: 100, portion: "70 г", category: "sauces", accent: "cream" },
  { id: "mayonnaise", name: "Майонез", description: "Классический майонез.", price: 100, portion: "70 г", category: "sauces", accent: "violet" },
  { id: "sour-cream", name: "Сметана", description: "Свежая сметана.", price: 100, portion: "70 г", category: "sauces", accent: "lime" },
  { id: "ketchup", name: "Кетчуп", description: "Домашний кетчуп.", price: 100, portion: "70 г", category: "sauces", accent: "red" },
  { id: "garlic-sauce", name: "Чесночный соус", description: "Нежный соус с чесноком и зеленью.", price: 70, portion: "70 г", category: "sauces", accent: "cream" },
  { id: "cheese-sauce", name: "Сырный соус", description: "Нежный сырный соус.", price: 100, portion: "70 г", category: "sauces", accent: "orange" },

  { id: "garlic-croutons", name: "Гренки с чесноком", description: "Хрустящие ржаные гренки с чесноком.", price: 200, portion: "100 г", category: "beer-snacks", accent: "lime" },

  { id: "mors", name: "Морс домашний", description: "Ягодный морс собственного приготовления.", price: 250, portion: "0,5 л", category: "drinks", accent: "red" },
  { id: "natakhtari", name: "Лимонад Натахтари", description: "Освежающий грузинский лимонад на выбор.", price: 250, portion: "1 бут", category: "drinks", accent: "lime" },
  { id: "borjomi", name: "Боржоми", description: "Минеральная вода из Грузии.", price: 250, portion: "1 бут", category: "drinks", accent: "green" },
  { id: "americano", name: "Кофе Американо", description: "Классический эспрессо с горячей водой.", price: 200, portion: "200 мл", category: "drinks", accent: "cream" },
  { id: "black-tea", name: "Чай чёрный", description: "Ароматный чайник чая.", price: 300, portion: "0,5 л", category: "drinks", accent: "orange" },

  { id: "baklava", name: "Пахлава", description: "Многослойная пахлава с грецким орехом.", price: 250, portion: "80 г", category: "desserts", accent: "orange" },
  { id: "jam", name: "Варенье ассорти", description: "Домашнее варенье к чаю.", price: 250, portion: "100 г", category: "desserts", accent: "red" },
  { id: "georgian-honey", name: "Мёд грузинский", description: "Натуральный цветочный мёд к чаю.", price: 250, portion: "100 г", category: "desserts", accent: "lime" },
  { id: "fruit-plate", name: "Фрукты", description: "Сезонное фруктовое ассорти.", price: 2800, portion: "1 кг", category: "desserts", accent: "violet" },
];

const money = (value: number) => `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
const glyphFor = (category: Dish["category"]) => {
  if (category === "khinkali") return "◒";
  if (category === "grill") return "♨";
  if (category === "fish") return "≈";
  if (category === "drinks") return "◊";
  if (category === "desserts") return "✧";
  if (category === "bakery") return "◐";
  if (category === "soups") return "◔";
  return "◉";
};

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<View>("home");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [toast, setToast] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);

  useEffect(() => {
    const savedCart = window.localStorage.getItem("twelve-chairs-cart");
    const savedFavorites = window.localStorage.getItem("twelve-chairs-favorites");
    if (savedCart) setCart(JSON.parse(savedCart) as CartItem[]);
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites) as string[]);
  }, []);

  useEffect(() => { window.localStorage.setItem("twelve-chairs-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { window.localStorage.setItem("twelve-chairs-favorites", JSON.stringify(favorites)); }, [favorites]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    }

    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setInstallHelpOpen(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const visibleDishes = useMemo(() => {
    let result = dishes;
    if (view === "favorites") result = result.filter((dish) => favorites.includes(dish.id));
    if (activeCategory !== "all") result = result.filter((dish) => dish.category === activeCategory);
    if (search.trim()) {
      const query = search.trim().toLocaleLowerCase("ru");
      result = result.filter((dish) => `${dish.name} ${dish.description}`.toLocaleLowerCase("ru").includes(query));
    }
    return result;
  }, [activeCategory, favorites, search, view]);

  const addToCart = (dish: Dish) => {
    setCart((items) => {
      const found = items.find((item) => item.id === dish.id);
      if (found) return items.map((item) => (item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item));
      return [...items, { ...dish, quantity: 1 }];
    });
    setToast(`${dish.name} добавлено в корзину`);
    window.setTimeout(() => setToast(""), 2400);
  };

  const changeQuantity = (id: string, delta: number) => {
    setCart((items) => items.map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item)).filter((item) => item.quantity > 0));
  };
  const clearCart = () => {
    setCart([]);
    setToast("Корзина очищена");
    window.setTimeout(() => setToast(""), 1800);
  };
  const toggleFavorite = (id: string) => setFavorites((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  const selectCategory = (category: CategoryId) => { setActiveCategory(category); setSearch(""); setView("menu"); };
  const handleInstall = async () => {
    if (!installPrompt) {
      setInstallHelpOpen(true);
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setInstallPrompt(null);
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cart.length) return;
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.get("name"),
          phone: formData.get("phone"),
          comment: formData.get("comment"),
          items: cart.map(({ id, name, price, quantity, portion }) => ({ id, name, price, quantity, portion })),
        }),
      });
      const data = (await response.json()) as { orderId?: number; message?: string };
      if (!response.ok || !data.orderId) throw new Error(data.message || "Ошибка оформления");
      setOrderId(data.orderId);
      setCart([]);
      setCheckoutOpen(false);
      setCartOpen(false);
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Не удалось оформить заказ");
      window.setTimeout(() => setToast(""), 3000);
    } finally { setIsSubmitting(false); }
  };

  return (
    <main className="app-shell">
      <section className="phone-frame">
        <header className="topbar">
          <button className="brand" aria-label="На главную" onClick={() => setView("home")}><span className="brand-mark">12</span><span className="brand-type"><b>СТУЛЬЕВ</b><small>кафе-хинкальная</small></span></button>
          <div className="top-actions">
            {!isInstalled && <button className="install-button" aria-label="Установить приложение" onClick={handleInstall}><Download size={15} /><span>Установить</span></button>}
            <button className="profile-button" aria-label="Контакты ресторана" onClick={() => setToast("ул. Советская, 33/1 · 8 967 021 11 00")}><Phone size={17} /></button>
          </div>
        </header>

        <div className="content-scroll">
          {view === "home" && <>
            <section className="hero-card">
              <div className="hero-copy"><div className="availability"><span /> Открыты до 23:00</div><h1>Вкус, за которым<br />возвращаются.</h1><p>Хинкали ручной лепки и огонь настоящего мангала.</p><button className="hero-action" onClick={() => selectCategory("all")}>Меню по категориям <ChevronRight size={18} /></button></div>
              <div className="hero-photo" role="img" aria-label="Хинкали ресторана" /><div className="hero-glow" />
            </section>

            <section className="section-block quick-menu-section">
              <div className="section-heading"><div><span>БЫСТРЫЙ ДОСТУП</span><h2>Категории меню</h2></div><button onClick={() => selectCategory("all")}>Все <ChevronRight size={16} /></button></div>
              <div className="category-grid">
                {categories.slice(1).map((category) => <button className="category-tile" key={category.id} onClick={() => selectCategory(category.id)}><i>{category.icon}</i><span>{category.label}</span></button>)}
              </div>
            </section>

            <section className="section-block featured-section">
              <div className="section-heading"><div><span>СЕГОДНЯ ОСОБЕННО</span><h2>Берут чаще всего</h2></div><button onClick={() => selectCategory("all")}>Все <ChevronRight size={16} /></button></div>
              <div className="featured-row">{dishes.filter((dish) => dish.tag).slice(0, 3).map((dish) => <FeaturedDish key={dish.id} dish={dish} onAdd={addToCart} />)}</div>
            </section>
          </>}

          {(view === "menu" || view === "favorites") && <section className="menu-page">
            <div className="page-title-row"><div><span>{view === "favorites" ? "ВАШ ВЫБОР" : "КАФЕ-ХИНКАЛЬНАЯ"}</span><h1>{view === "favorites" ? "Избранное" : "Наше меню"}</h1></div><button className="filter-button" aria-label="Показать все категории" onClick={() => selectCategory("all")}><SlidersHorizontal size={19} /></button></div>
            <label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск блюда" /><button aria-label="Очистить поиск" className={search ? "clear-search is-visible" : "clear-search"} onClick={() => setSearch("")}><X size={15} /></button></label>
            {view === "menu" && <div className="category-pills">{categories.map((category) => <button key={category.id} className={activeCategory === category.id ? "category-pill active" : "category-pill"} onClick={() => setActiveCategory(category.id)}>{category.label}</button>)}</div>}
            <div className="menu-result-row"><span>{activeCategory === "all" ? "Все блюда" : categories.find((category) => category.id === activeCategory)?.label}</span><small>{visibleDishes.length} позиций</small></div>
            {visibleDishes.length ? <div className="dish-list">{visibleDishes.map((dish) => <DishCard key={dish.id} dish={dish} isFavorite={favorites.includes(dish.id)} onFavorite={toggleFavorite} onAdd={addToCart} onOpen={setSelectedDish} />)}</div> : <EmptyFavorites onMenu={() => selectCategory("all")} />}
          </section>}
        </div>

        {toast && <div className="toast"><Sparkles size={16} />{toast}</div>}
        <button className={cartCount ? "floating-cart visible" : "floating-cart"} onClick={() => setCartOpen(true)} aria-label="Открыть корзину"><ShoppingBag size={21} /><span>{cartCount} · {money(cartTotal)}</span></button>
        <nav className="bottom-nav" aria-label="Основная навигация">
          <button className={view === "home" ? "nav-item active" : "nav-item"} onClick={() => setView("home")}><Home size={20} /><span>Главная</span></button>
          <button className={view === "menu" ? "nav-item active" : "nav-item"} onClick={() => selectCategory("all")}><Menu size={20} /><span>Меню</span></button>
          <button className={view === "favorites" ? "nav-item active" : "nav-item"} onClick={() => setView("favorites")}><Heart size={20} fill={view === "favorites" ? "currentColor" : "none"} /><span>Избранное</span></button>
          <button className="nav-item cart-nav" onClick={() => setCartOpen(true)}><ShoppingBag size={20} /><span>Корзина</span>{cartCount > 0 && <b>{cartCount}</b>}</button>
        </nav>

        {selectedDish && <DishModal dish={selectedDish} favorite={favorites.includes(selectedDish.id)} onClose={() => setSelectedDish(null)} onFavorite={toggleFavorite} onAdd={(dish) => { addToCart(dish); setSelectedDish(null); }} />}
        {cartOpen && <CartDrawer cart={cart} cartTotal={cartTotal} onClose={() => setCartOpen(false)} onChangeQuantity={changeQuantity} onCheckout={() => { if (cart.length) setCheckoutOpen(true); }} onClear={clearCart} />}
        {checkoutOpen && <CheckoutModal total={cartTotal} onClose={() => setCheckoutOpen(false)} onSubmit={submitOrder} isSubmitting={isSubmitting} />}
        {orderId && <OrderSuccess id={orderId} onClose={() => setOrderId(null)} />}
        {installHelpOpen && <InstallHelpModal onClose={() => setInstallHelpOpen(false)} />}
      </section>
    </main>
  );
}

function FeaturedDish({ dish, onAdd }: { dish: Dish; onAdd: (dish: Dish) => void }) {
  return <article className={`featured-card ${dish.accent}`}><div className="featured-shape">{glyphFor(dish.category)}</div><span>{dish.tag}</span><h3>{dish.name}</h3><div><b>{money(dish.price)}</b><button onClick={() => onAdd(dish)} aria-label={`Добавить ${dish.name}`}><Plus size={18} /></button></div></article>;
}

function DishCard({ dish, isFavorite, onFavorite, onAdd, onOpen }: { dish: Dish; isFavorite: boolean; onFavorite: (id: string) => void; onAdd: (dish: Dish) => void; onOpen: (dish: Dish) => void }) {
  return <article className="dish-card"><button className={`dish-visual ${dish.accent}`} onClick={() => onOpen(dish)} aria-label={`Подробнее: ${dish.name}`}><span>{glyphFor(dish.category)}</span>{dish.tag && <em>{dish.tag}</em>}</button><div className="dish-info"><div className="dish-title"><button onClick={() => onOpen(dish)}>{dish.name}</button><button className={isFavorite ? "heart-button saved" : "heart-button"} onClick={() => onFavorite(dish.id)} aria-label="Добавить в избранное"><Heart size={18} fill={isFavorite ? "currentColor" : "none"} /></button></div><p>{dish.description}</p><div className="dish-bottom"><span>{dish.portion}</span><b>{money(dish.price)}</b><button onClick={() => onAdd(dish)} aria-label={`Добавить ${dish.name}`}><Plus size={18} /></button></div></div></article>;
}

function EmptyFavorites({ onMenu }: { onMenu: () => void }) {
  return <div className="empty-state"><Heart size={27} /><h3>Здесь пока пусто</h3><p>Сохраняйте блюда сердечком, чтобы быстро найти их позже.</p><button onClick={onMenu}>Открыть меню</button></div>;
}

function DishModal({ dish, favorite, onClose, onFavorite, onAdd }: { dish: Dish; favorite: boolean; onClose: () => void; onFavorite: (id: string) => void; onAdd: (dish: Dish) => void }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="dish-modal" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={20} /></button><div className={`modal-visual ${dish.accent}`}><span>{glyphFor(dish.category)}</span></div><div className="modal-content"><div className="modal-kicker">{categories.find((item) => item.id === dish.category)?.label} · {dish.portion}</div><h2>{dish.name}</h2><p>{dish.description}</p><div className="modal-note"><UtensilsCrossed size={17} />Готовим сразу после вашего заказа</div><div className="modal-actions"><button className={favorite ? "modal-favorite saved" : "modal-favorite"} onClick={() => onFavorite(dish.id)}><Heart size={19} fill={favorite ? "currentColor" : "none"} /></button><button className="add-main" onClick={() => onAdd(dish)}>В корзину <b>{money(dish.price)}</b><Plus size={18} /></button></div></div></section></div>;
}

function CartDrawer({ cart, cartTotal, onClose, onChangeQuantity, onCheckout, onClear }: { cart: CartItem[]; cartTotal: number; onClose: () => void; onChangeQuantity: (id: string, delta: number) => void; onCheckout: () => void; onClear: () => void }) {
  return <div className="modal-backdrop cart-backdrop" onMouseDown={onClose}><section className="cart-drawer" onMouseDown={(event) => event.stopPropagation()}><header><div><span>ВАШ ЗАКАЗ</span><h2>Корзина</h2></div><button className="modal-close" onClick={onClose}><X size={20} /></button></header>{cart.length ? <><div className="cart-lines">{cart.map((item) => <div className="cart-line" key={item.id}><div className={`cart-symbol ${item.accent}`}>{glyphFor(item.category)}</div><div><b>{item.name}</b><span>{item.portion} · {money(item.price)}</span><div className="quantity"><button onClick={() => onChangeQuantity(item.id, -1)}><Minus size={15} /></button><strong>{item.quantity}</strong><button onClick={() => onChangeQuantity(item.id, 1)}><Plus size={15} /></button></div></div><em>{money(item.price * item.quantity)}</em></div>)}</div><div className="cart-summary"><p><span>Блюда</span><b>{money(cartTotal)}</b></p><div><span>Итого</span><strong>{money(cartTotal)}</strong></div></div><div className="cart-actions"><button className="clear-cart-btn" onClick={onClear}>Очистить корзину</button><button className="checkout-button" onClick={onCheckout}>Оформить заказ <ChevronRight size={19} /></button></div></> : <div className="cart-empty"><ShoppingBag size={29} /><h3>Корзина пуста</h3><p>Добавьте любимые блюда из меню.</p><button onClick={onClose}>К меню</button></div>}</section></div>;
}

function CheckoutModal({ total, onClose, onSubmit, isSubmitting }: { total: number; onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; isSubmitting: boolean }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><form className="checkout-modal" onSubmit={onSubmit} onMouseDown={(event) => event.stopPropagation()}><header><div><span>ЗАКАЗ НА САМОВЫВОЗ</span><h2>Оформление</h2></div><button type="button" className="modal-close" onClick={onClose}><X size={20} /></button></header><label>Ваше имя<input name="name" required minLength={2} placeholder="Как к вам обращаться?" /></label><label>Телефон<input name="phone" required minLength={6} inputMode="tel" placeholder="+7 (___) ___-__-__" /></label><label>Комментарий к заказу<textarea name="comment" placeholder="Например, без лука" rows={2} /></label><div className="checkout-address"><MapPin size={18} /><div><b>Самовывоз · Советская, 33/1</b><span>Мы позвоним, когда заказ будет готов</span></div></div><button className="checkout-button" disabled={isSubmitting}>{isSubmitting ? "Отправляем..." : <>Заказать · {money(total)} <ChevronRight size={19} /></>}</button></form></div>;
}

function OrderSuccess({ id, onClose }: { id: number; onClose: () => void }) {
  return <div className="modal-backdrop success-backdrop"><section className="success-modal"><div className="success-icon"><PackageCheck size={30} /></div><span>ЗАКАЗ ПРИНЯТ</span><h2>Спасибо!</h2><p>Заказ №{id} уже на кухне. Мы свяжемся с вами, когда его можно будет забрать.</p><div><Clock3 size={17} />Ориентировочно 30–40 минут</div><button onClick={onClose}>Отлично</button></section></div>;
}

function InstallHelpModal({ onClose }: { onClose: () => void }) {
  return <div className="modal-backdrop success-backdrop" onMouseDown={onClose}><section className="install-modal" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={20} /></button><div className="install-icon"><Download size={27} /></div><span>ПРИЛОЖЕНИЕ «12 СТУЛЬЕВ»</span><h2>Установите на телефон</h2><p>После установки меню открывается отдельным приложением, а выбранные блюда и избранное сохраняются на устройстве.</p><div className="install-steps"><b>iPhone / Safari</b><ol><li>Нажмите «Поделиться» внизу Safari.</li><li>Выберите «На экран “Домой”».</li><li>Подтвердите добавление.</li></ol></div><div className="install-steps"><b>Android / Chrome</b><p>Откройте меню браузера ⋮ и выберите «Установить приложение» или «Добавить на главный экран».</p></div><button onClick={onClose}>Понятно</button></section></div>;
}

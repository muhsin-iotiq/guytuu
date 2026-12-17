export type MenuPage = {
  id: string;
  title: string;
  kind: "cover" | "poster" | "back";
  src?: string;
  paper?: string;
  cream?: string;
  band?: string;
  edgeLeft?: string;
  edgeRight?: string;
};

export const MENU_PAGES: MenuPage[] = [
  {
    id: "cover",
    title: "Kapak",
    kind: "cover",
    paper: "/assets/paper/mercimek-paper.jpg",
  },
  {
    id: "guytu",
    title: "Guytu Çeşitleri",
    kind: "poster",
    src: "/assets/menu-guytu.jpg",
    edgeLeft: "/assets/paper/guytu-l.jpg",
    edgeRight: "/assets/paper/guytu-r.jpg",
    paper: "/assets/paper/guytu-paper.jpg",
    cream: "#e6be9b",
    band: "#51010b",
  },
  {
    id: "pilav-doner",
    title: "Pilav Üstü Döner",
    kind: "poster",
    src: "/assets/menu-pilav-ustu-doner.jpg",
    edgeLeft: "/assets/paper/pilav-l.jpg",
    edgeRight: "/assets/paper/pilav-r.jpg",
    paper: "/assets/paper/pilav-paper.jpg",
    cream: "#fadec6",
    band: "#55020f",
  },
  {
    id: "mercimek",
    title: "Mercimek Çorbası",
    kind: "poster",
    src: "/assets/menu-mercimek-corbasi.jpg",
    edgeLeft: "/assets/paper/mercimek-l.jpg",
    edgeRight: "/assets/paper/mercimek-r.jpg",
    paper: "/assets/paper/mercimek-paper.jpg",
    cream: "#f4d3b2",
    band: "#51020c",
  },
  {
    id: "icecek",
    title: "İçecekler",
    kind: "poster",
    src: "/assets/menu-icecek.jpg",
    edgeLeft: "/assets/paper/icecek-l.jpg",
    edgeRight: "/assets/paper/icecek-r.jpg",
    paper: "/assets/paper/icecek-paper.jpg",
    cream: "#f4d5b6",
    band: "#57020f",
  },
  {
    id: "guytu-kayik",
    title: "Guytu Kayık · Yakında",
    kind: "poster",
    src: "/assets/menu-guytu-kayik-yakinda.jpg",
    edgeLeft: "/assets/paper/kayik-l.jpg",
    edgeRight: "/assets/paper/kayik-r.jpg",
    paper: "/assets/paper/kayik-paper.jpg",
    cream: "#f6d5b6",
    band: "#4e010e",
  },
  {
    id: "back",
    title: "Afiyet olsun",
    kind: "back",
    paper: "/assets/paper/icecek-paper.jpg",
  },
];

export const BOOK_PAGE_COUNT = MENU_PAGES.length;
export const LOGO_MARK = "/assets/logo-mark.png";
export const WAVE_SRC = "/assets/slices/wave.jpg";

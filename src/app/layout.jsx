import "./globals.css";

export const metadata = {
  title: "Carrera’s Resto | Pizza, Smash Burgers & Café à Laval",
  description: "Découvrez le menu de Carrera’s Pizza Burger Cafe à Fabreville, Laval. Pizzas, smash burgers, poutines et café. Commandes à emporter et demandes de livraison.",
  metadataBase: new URL("https://carreras-resto-plum.vercel.app"),
  openGraph: {
    title: "Carrera’s Resto | Laval",
    description: "Pizza · Smash Burgers · Poutine · Café",
    images: ["https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
    locale: "fr_CA",
    type: "website"
  }
};

export default function RootLayout({ children }) {
  return <html lang="fr-CA"><body>{children}</body></html>;
}
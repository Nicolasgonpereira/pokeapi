import type { Metadata } from 'next';
import { Bricolage_Grotesque, Figtree, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { CompareProvider } from './components/CompareContext';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import CompareDrawer from './components/CompareDrawer';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-figtree',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Pokédex Atlas — Enciclopédia PokéAPI v2',
    template: '%s · Pokédex Atlas',
  },
  description:
    'Explore todos os Pokémon da PokéAPI v2 com atributos completos, calculadora de stats, matriz de tipos, árvores de evolução, golpes, encontros selvagens, sons e comparador lado a lado.',
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('pokedex-theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}else if(window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${bricolage.variable} ${figtree.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <CompareProvider>
          <SiteHeader />
          <main className="shell-main">{children}</main>
          <SiteFooter />
          <CompareDrawer />
        </CompareProvider>
      </body>
    </html>
  );
}

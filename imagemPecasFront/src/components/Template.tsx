'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

interface TemplateProps {
  children: React.ReactNode
  loading?: boolean;
}

export const Template: React.FC<TemplateProps> = ({children, loading = false}: TemplateProps) => {
  return (
    <>
      <Header />
        <div className={`container mx-auto mt-8 px-4 ${loading ? "animate-pulse":""}`}>
          <RenderIf condition={loading}>
              <div className="text-center">
                <Loading/>
            </div>
          </RenderIf>
          {children}
      </div>
      <Footer />
    </>
  )
}

interface RenderIfProps {
  condition?: boolean;
  children: React.ReactNode;
}

export const RenderIf: React.FC<RenderIfProps> = ({condition, children}) =>{
  if(condition){
    return children
  }
  return false;
}

const Loading: React.FC = () => {
  return (
    <div className="text-center">
      <div role="status">
        <svg
          aria-hidden="true"
          className="inline w-10 h-10 text-gray-200 animate-spin fill-blue-600"
          viewBox="0 0 100 101"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
            fill="currentColor"
          />
          <path
            d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
            fill="currentFill"
          />
        </svg>
        <span className="sr-only">Carregando...</span>
      </div>
    </div>
  );
};

const Header: React.FC = () => {
  const pathname = usePathname();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // muda o tema
  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const navLinks = [
    { name: 'Galeria', href: '/galeria' },
    { name: 'Adicionar imagem', href: '/formulario' },
  ];

  return (
    <header className="sticky z-50 top-0 w-full bg-primary/80">
      <div className="container mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/galeria" className="text-2xl font-extrabold tracking-tight text-secondary/80 hover:text-accent transition-colors">
          ACERVO
        </Link>

        {/* Links e Botão de Tema */}
        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors text-foreground/80 hover:text-accent ${
                    isActive ? 'text-accent font-semibold' : 'text-foreground/80'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Botão de Dark e Light Mode */}
          <button
            onClick={toggleTheme}
            aria-label="Alternar tema"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-secondary/30 bg-background/50 text-foreground transition-colors hover:bg-accent/20"
          >
            {isDark ? (
              /* Ícone Light */
              <svg className="h-5 w-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              /* Ícone Dark */
              <svg className="h-5 w-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-primary/80 text-secondary mt-12 ">
      <div className="container mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Marca */}
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-secondary">
              ACERVO
            </h2>
            <p className="mt-3 text-sm text-secondary/70 leading-relaxed">
              Preservando e organizando a memória visual de peças de computador.
              Projeto acadêmico de galeria digital.
            </p>
          </div>

          {/* Navegação */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-accent mb-3">
              Navegação
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/galeria" className="text-secondary/80 hover:text-accent transition-colors">
                  Galeria
                </Link>
              </li>
              <li>
                <Link href="/formulario" className="text-secondary/80 hover:text-accent transition-colors">
                  Adicionar Imagem
                </Link>
              </li>
            </ul>
          </div>


          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-accent mb-3">
              Sobre o Projeto
            </h3>
            <p className="text-sm text-secondary/70 leading-relaxed">
              Desenvolvido utilizando Next.js, Postgre, Spring Boot e Docker.
            </p>
            <p className="mt-3 text-xs text-secondary/70">
              © {new Date().getFullYear()} Acervo — Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};


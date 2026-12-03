import { HttpClient } from '@angular/common/http';
import {
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideFileDown } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { map } from 'rxjs';
import {
  ARQUIVO_INDICE,
  Capitulo,
  SLUG_INDICE,
  capitulosDoIndice,
  converterMarkdown,
} from './markdown';

export const PASTA_MANUAL = '/manual';
export const ROTA_MANUAL = '/ajuda';
export const ARQUIVO_PDF = `${PASTA_MANUAL}/manual-do-usuario.pdf`;

@Component({
  selector: 'app-manual',
  imports: [RouterLink, RouterLinkActive, NgIcon, HlmButton],
  providers: [provideIcons({ lucideFileDown })],
  templateUrl: './manual.html',
  styleUrl: './manual.css',
  encapsulation: ViewEncapsulation.None,
})
export class ManualComponent {
  private readonly http = inject(HttpClient);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly rotaManual = ROTA_MANUAL;
  readonly arquivoPdf = ARQUIVO_PDF;

  readonly capitulos = signal<Capitulo[]>([]);
  readonly conteudo = signal<SafeHtml | null>(null);
  readonly erro = signal<string | null>(null);

  private readonly corpo = viewChild<ElementRef<HTMLElement>>('corpo');

  private readonly capituloDaRota = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('capitulo'))),
    {
      initialValue: null,
    },
  );
  private readonly fragmento = toSignal(this.route.fragment, { initialValue: null });

  private carregado: string | null = null;

  constructor() {
    this.http.get(`${PASTA_MANUAL}/${ARQUIVO_INDICE}`, { responseType: 'text' }).subscribe({
      next: (indice) => this.capitulos.set(capitulosDoIndice(indice)),
      error: () => this.erro.set('Não foi possível carregar o manual.'),
    });

    effect(() => {
      const slug = this.capituloDaRota();
      const capitulos = this.capitulos();
      if (!capitulos.length) return;
      const chave = slug ?? SLUG_INDICE;
      if (chave === this.carregado) return;
      this.carregado = chave;
      this.carregar(slug, capitulos);
    });

    afterRenderEffect(() => {
      const fragmento = this.fragmento();
      const corpo = this.corpo()?.nativeElement;
      if (!this.conteudo() || !corpo) return;
      ajustarImagens(corpo);
      if (fragmento) document.getElementById(fragmento)?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
  }

  private carregar(slug: string | null, capitulos: Capitulo[]): void {
    if (slug && !capitulos.some((c) => c.slug === slug)) {
      this.conteudo.set(null);
      this.erro.set('Capítulo não encontrado.');
      return;
    }
    const arquivo = slug ? `${slug}.md` : ARQUIVO_INDICE;
    const caminhoAtual = slug ? `${ROTA_MANUAL}/${slug}` : ROTA_MANUAL;
    this.erro.set(null);
    this.http.get(`${PASTA_MANUAL}/${arquivo}`, { responseType: 'text' }).subscribe({
      next: async (markdown) => {
        const html = await converterMarkdown(markdown, {
          link: (destino, ancora) => {
            const base =
              destino === null
                ? caminhoAtual
                : destino === SLUG_INDICE
                  ? ROTA_MANUAL
                  : `${ROTA_MANUAL}/${destino}`;
            return ancora ? `${base}#${ancora}` : base;
          },
          imagem: (caminho) => `${PASTA_MANUAL}/${caminho}`,
          idTitulo: (id) => id,
        });
        if (this.carregado !== (slug ?? SLUG_INDICE)) return;
        this.conteudo.set(this.sanitizer.bypassSecurityTrustHtml(html));
      },
      error: () => {
        this.conteudo.set(null);
        this.erro.set('Não foi possível carregar este capítulo.');
      },
    });
  }

  aoClicar(evento: MouseEvent): void {
    if (evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    const link = (evento.target as HTMLElement | null)?.closest('a');
    const href = link?.getAttribute('href');
    if (!href?.startsWith(ROTA_MANUAL)) return;
    evento.preventDefault();
    void this.router.navigateByUrl(href);
  }
}

export const ESCALA_DOS_PRINTS = 2;

export function ajustarImagens(raiz: ParentNode): void {
  for (const imagem of Array.from(raiz.querySelectorAll('img'))) {
    const ajustar = () => {
      if (imagem.naturalWidth) imagem.style.width = `${imagem.naturalWidth / ESCALA_DOS_PRINTS}px`;
    };
    if (imagem.complete) ajustar();
    else imagem.addEventListener('load', ajustar, { once: true });
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeClosed } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { AuthApi } from '../../core/api/auth-api';
import { mensagemErro } from '../../core/api/erro-http';
import { Sessao } from '../../core/auth/sessao';
import { ToastService } from '../../core/toast';

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-login',
  imports: [FormsModule, HlmButton, HlmInput, NgIcon],
  providers: [provideIcons({ lucideEye, lucideEyeClosed })],
  templateUrl: './login.html',
})
export class LoginComponent {
  private readonly api = inject(AuthApi);
  private readonly sessao = inject(Sessao);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly email = signal('');
  readonly senha = signal('');
  readonly senhaVisivel = signal(false);
  readonly carregando = signal(false);
  readonly erroEmail = signal<string | null>(null);
  readonly erroSenha = signal<string | null>(null);

  alterarEmail(valor: string): void {
    this.email.set(valor);
    this.erroEmail.set(null);
  }

  alterarSenha(valor: string): void {
    this.senha.set(valor);
    this.erroSenha.set(null);
  }

  alternarVisibilidadeSenha(): void {
    this.senhaVisivel.update((visivel) => !visivel);
  }

  entrar(): void {
    const email = this.email().trim();
    const senha = this.senha();

    this.erroEmail.set(
      !email ? 'Informe o e-mail.' : FORMATO_EMAIL.test(email) ? null : 'Informe um e-mail válido.',
    );
    this.erroSenha.set(senha ? null : 'Informe a senha.');
    if (this.erroEmail() || this.erroSenha()) return;

    this.carregando.set(true);
    this.api.login({ email, senha }).subscribe({
      next: (resposta) => {
        this.sessao.entrar(resposta);
        void this.router.navigate(['/']);
      },
      error: (erro: unknown) => {
        this.carregando.set(false);
        this.toast.erro('Não foi possível entrar', mensagemErro(erro, 'Tente novamente.'));
      },
    });
  }
}

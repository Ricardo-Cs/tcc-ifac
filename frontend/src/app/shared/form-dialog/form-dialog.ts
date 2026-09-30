import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideLoaderCircle } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';

@Component({
  selector: 'app-form-dialog',
  imports: [NgIcon, HlmButton, ...HlmDialogImports],
  providers: [provideIcons({ lucideCircleAlert, lucideLoaderCircle })],
  templateUrl: './form-dialog.html',
})
export class FormDialogComponent {
  readonly aberto = input(false);
  readonly titulo = input.required<string>();
  readonly descricao = input('');
  readonly salvando = input(false);
  readonly rotuloSalvar = input('Salvar');
  readonly larguraClasse = input('sm:max-w-md');
  readonly erro = input<string | null>(null);

  readonly fechar = output<void>();
  readonly salvar = output<void>();
}

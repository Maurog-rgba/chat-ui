import {
  ChangeDetectionStrategy,
  Component,
  signal,
  inject,
  effect,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

// Interface para definir a estrutura de uma mensagem no chat
interface Message {
  author: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './chat.component.html',
  styles: [
    `
      :host {
        display: block;
        height: 100vh;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ChatComponent {
  private apiService = inject(ApiService);
  @ViewChild('chatContainer') private chatContainer!: ElementRef;

  prompt = signal('');
  messages = signal<Message[]>([
    { author: 'bot', text: 'Olá! Estou pronto para conversar. Envie uma mensagem para começar.' }
  ]);
  isLoading = signal(false);

  constructor() {
    effect(() => {
      this.messages();
      this.scrollToBottom();
    });
  }

  sendMessage(): void {
    const userPrompt = this.prompt().trim();
    if (!userPrompt || this.isLoading()) {
      return;
    }

    this.messages.update((msgs) => [...msgs, { author: 'user', text: userPrompt }]);
    this.isLoading.set(true);
    const currentPrompt = this.prompt();
    this.prompt.set('');

    this.apiService.generateText(currentPrompt).subscribe({
      next: (response) => {
        this.messages.update((msgs) => [
          ...msgs,
          { author: 'bot', text: response.generated_text },
        ]);
      },
      error: (err) => {
        console.error('Erro na chamada da API:', err);
        this.messages.update((msgs) => [
          ...msgs,
          {
            author: 'bot',
            text: 'Desculpe, não consegui me conectar à API. Verifique se ela está rodando e tente novamente.',
          },
        ]);
      },
      complete: () => {
        this.isLoading.set(false);
      },
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.chatContainer) {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }
    }, 0);
  }
}

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface ApiResponse {
  generated_text: string;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://127.0.0.1:8000/generate';

  /**
   * Envia um prompt para a API e retorna a resposta.
   * @param prompt O texto a ser enviado para a API.
   * @returns Um Observable com a resposta da API.
   */
  generateText(prompt: string): Observable<ApiResponse> {
    const body = {
      prompt: prompt,
      max_length: 150,
    };
    return this.http.post<ApiResponse>(this.apiUrl, body);
  }
}

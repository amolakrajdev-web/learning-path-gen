import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  // We use a BehaviorSubject to broadcast the auth state to other components
  private authStatus = new BehaviorSubject<boolean>(this.hasToken());

  // Expose the auth state as an Observable
  public isAuthenticated = this.authStatus.asObservable();

  constructor(private http: HttpClient) {}

  register(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, credentials);
  }

  login(credentials: any): Observable<any> {
    return this.http
      .post<{ message: string; token: string }>(
        `${this.apiUrl}/login`,
        credentials
      )
      .pipe(
        tap((response) => {
          // When login is successful, save the token
          this.saveToken(response.token);
          this.authStatus.next(true); // Broadcast that user is logged in
        })
      );
  }

  logout() {
    this.removeToken();
    this.authStatus.next(false); // Broadcast that user is logged out
  }

  // --- Token Management ---

  private saveToken(token: string) {
    localStorage.setItem('auth_token', token);
  }

  private removeToken() {
    localStorage.removeItem('auth_token');
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  public getToken(): string | null {
    return localStorage.getItem('auth_token');
  }
}

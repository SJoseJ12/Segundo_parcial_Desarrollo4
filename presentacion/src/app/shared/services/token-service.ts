import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { IToken } from '../models/interfaces';

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private readonly JWT_TOKEN = 'JWT_TOKEN';
  private readonly REFRESH_TOKEN = 'REFRESH_TOKEN';
  private readonly helper = new JwtHelperService();

  public setToken(token: string): void {
    localStorage.setItem(this.JWT_TOKEN, token);
  }

  public setRefreshToken(token: string): void {
    localStorage.setItem(this.REFRESH_TOKEN, token);
  }

  public setTokens(tokens: IToken): void {
    this.setToken(tokens.token);
    this.setRefreshToken(tokens.tkRef);
  }

  public get token(): string | null {
    return localStorage.getItem(this.JWT_TOKEN);
  }

  public get refreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN);
  }

  public eliminarTokens(): void {
    localStorage.removeItem(this.JWT_TOKEN);
    localStorage.removeItem(this.REFRESH_TOKEN);
  }

  public decodeToken(): any {
    if (!this.token) {
      return null;
    }
    return this.helper.decodeToken(this.token);
  }

  public jwtTokenExp(): boolean {
    if (!this.token) {
      return true;
    }
    return this.helper.isTokenExpired(this.token);
  }

  public tokenTimeToExp(): number {
    const decoded = this.decodeToken();
    return decoded ? decoded.exp - Date.now() / 1000 : 0;
  }
}

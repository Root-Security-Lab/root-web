export interface CaptchaHandle {
  getToken(): string
  reset(): void
  focus(): void
}

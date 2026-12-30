export class ErroApi extends Error {
  readonly status: number;
  readonly esperaEmSegundos: number | null;

  constructor(mensagem: string, status: number, esperaEmSegundos: number | null = null) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.esperaEmSegundos = esperaEmSegundos;
  }
}

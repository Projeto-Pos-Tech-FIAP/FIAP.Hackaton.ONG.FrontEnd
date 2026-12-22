import { ApiError, extrairErro, requisitar } from '@/services/api';

function respostaFake(status: number, corpo: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (corpo === undefined ? '' : JSON.stringify(corpo)),
  } as unknown as Response;
}

describe('cliente HTTP', () => {
  const fetchOriginal = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = fetchOriginal;
  });

  it('envia JSON com o token Bearer e devolve o corpo', async () => {
    const fetchMock = jest.fn().mockResolvedValue(respostaFake(202, { status: 'Recebida' }));
    globalThis.fetch = fetchMock;

    const resposta = await requisitar<{ status: string }>('POST', '/api/doacoes', {
      corpo: { idCampanha: 'c1', valorDoacao: 10 },
      token: 'abc',
      baseUrl: 'http://gateway',
    });

    expect(resposta.status).toBe('Recebida');
    const [url, opcoes] = fetchMock.mock.calls[0];
    expect(url).toBe('http://gateway/api/doacoes');
    expect(opcoes.method).toBe('POST');
    expect(opcoes.headers.Authorization).toBe('Bearer abc');
    expect(JSON.parse(opcoes.body)).toEqual({ idCampanha: 'c1', valorDoacao: 10 });
  });

  it('transforma ProblemDetails em ApiError com o detail da API', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(
      respostaFake(400, { title: 'Regra de negócio violada', detail: 'A campanha foi cancelada e não aceita doações.', status: 400 }),
    );

    await expect(requisitar('POST', '/api/doacoes', { baseUrl: 'http://g' })).rejects.toMatchObject({
      status: 400,
      message: 'A campanha foi cancelada e não aceita doações.',
    });
  });

  it('usa a primeira mensagem de validação quando houver', () => {
    const erro = extrairErro(400, { title: 'One or more validation errors occurred.', errors: { Email: ['O e-mail é obrigatório.'] } });
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.message).toBe('O e-mail é obrigatório.');
    expect(erro.detalhes).toEqual(['O e-mail é obrigatório.']);
  });

  it('usa mensagem amigável para 401 sem corpo (bloqueio do Kong)', () => {
    expect(extrairErro(401, null).message).toContain('sessão expirou');
  });

  it('informa falha de conexão com o servidor', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));

    await expect(requisitar('GET', '/api/dashboard/publico', { baseUrl: 'http://offline' })).rejects.toMatchObject({
      status: 0,
    });
  });
});

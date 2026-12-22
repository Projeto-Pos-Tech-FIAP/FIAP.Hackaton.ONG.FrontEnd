import { cpfValido } from '@/utils/cpf';
import { interpretarDataBr } from '@/utils/datas';
import { interpretarValor } from '@/utils/formatadores';

export type CamposCadastro = 'nome' | 'email' | 'cpf' | 'senha' | 'confirmacao';

export function validarCadastro(valores: Record<CamposCadastro, string>): Partial<Record<CamposCadastro, string>> {
  const erros: Partial<Record<CamposCadastro, string>> = {};
  if (valores.nome.trim().split(/\s+/).length < 2) erros.nome = 'Informe nome e sobrenome.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valores.email.trim())) erros.email = 'E-mail inválido.';
  if (!cpfValido(valores.cpf)) erros.cpf = 'CPF inválido.';
  if (valores.senha.length < 8 || !/\d/.test(valores.senha) || !/[a-zA-Z]/.test(valores.senha)) {
    erros.senha = 'Mínimo de 8 caracteres, com letras e números.';
  }
  if (valores.confirmacao !== valores.senha) erros.confirmacao = 'As senhas não conferem.';
  return erros;
}

export type CamposCampanha = 'titulo' | 'descricao' | 'dataInicio' | 'dataFim' | 'meta';

export function validarCampanha(
  valores: Record<CamposCampanha, string>,
  status: string,
  hoje = new Date(),
): Partial<Record<CamposCampanha, string>> {
  const erros: Partial<Record<CamposCampanha, string>> = {};
  if (!valores.titulo.trim()) erros.titulo = 'Informe o título.';
  if (!valores.descricao.trim()) erros.descricao = 'Informe a descrição.';

  const inicio = interpretarDataBr(valores.dataInicio);
  const fim = interpretarDataBr(valores.dataFim, true);
  if (!inicio) erros.dataInicio = 'Use o formato DD/MM/AAAA.';
  if (!fim) erros.dataFim = 'Use o formato DD/MM/AAAA.';
  else if (status === 'Ativa' && fim.getTime() < hoje.getTime()) erros.dataFim = 'A data de término não pode estar no passado.';
  else if (inicio && fim.getTime() <= inicio.getTime()) erros.dataFim = 'O término deve ser depois do início.';

  const meta = interpretarValor(valores.meta);
  if (meta === null || meta <= 0) erros.meta = 'A meta financeira deve ser maior que zero.';
  return erros;
}

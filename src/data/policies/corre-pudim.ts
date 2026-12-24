import type { PolicyDocument } from './types';

export const correPudimContact = 'allan@allanbatista.com.br';

export const privacyPolicyCorrePudim: PolicyDocument = {
  id: 'politica-de-privacidade',
  titulo: 'Política de Privacidade',
  versao: '1.0',
  data: 'dezembro de 2026',
  idioma: 'Português do Brasil',
  sections: [
    {
      id: 'resumo',
      heading: 'Resumo',
      blocks: [
        {
          type: 'paragraph',
          text: 'Corre, Pudim! é um jogo infantil para Android que funciona offline. O jogo não coleta, transmite ou compartilha dados pessoais e não exige cadastro, conta ou login.',
        },
      ],
    },
    {
      id: 'dados-coletados',
      heading: 'Dados coletados',
      blocks: [
        {
          type: 'paragraph',
          text: 'Nenhum dado pessoal é coletado. O jogo não usa ferramentas de análise nem envia informações a servidores.',
        },
      ],
    },
    {
      id: 'dados-armazenados-no-aparelho',
      heading: 'Dados armazenados no aparelho',
      blocks: [
        {
          type: 'paragraph',
          text: 'A escolha do personagem e a pontuação ficam na memória do jogo enquanto ele está aberto. Se o Android encerrar o jogo, ele volta à tela de escolha na próxima abertura.',
        },
      ],
    },
    {
      id: 'criancas',
      heading: 'Crianças',
      blocks: [
        {
          type: 'paragraph',
          text: 'O jogo foi desenvolvido para crianças e não coleta dados pessoais das crianças ou de seus responsáveis.',
        },
      ],
    },
    {
      id: 'permissoes-e-anuncios',
      heading: 'Permissões e anúncios',
      blocks: [
        {
          type: 'paragraph',
          text: 'O jogo não solicita acesso à câmera, ao microfone, à localização ou aos contatos. Não há anúncios, compras dentro do jogo ou assinaturas.',
        },
      ],
    },
    {
      id: 'alteracoes-nesta-politica',
      heading: 'Alterações nesta política',
      blocks: [
        {
          type: 'paragraph',
          text: 'Mudanças nesta política serão publicadas nesta página com a data da atualização.',
        },
      ],
    },
    {
      id: 'contato',
      heading: 'Contato',
      blocks: [
        { type: 'paragraph', text: 'Envie suas dúvidas sobre privacidade por e-mail.' },
        { type: 'link', label: correPudimContact, to: `mailto:${correPudimContact}` },
      ],
    },
  ],
};

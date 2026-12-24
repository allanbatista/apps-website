import { SITE } from '../site';
import type { PolicyDocument } from './types';

export const privacyPolicySuperWorms: PolicyDocument = {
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
          text: 'O jogo funciona offline nos modos solo e contra bots e não coleta, não transmite e não compartilha dados pessoais. Não há cadastro, conta, login, anúncios, compras ou ferramentas de análise.',
        },
      ],
    },
    {
      id: 'dados-coletados',
      heading: 'Dados coletados',
      blocks: [
        { type: 'paragraph', text: 'Nenhum dado pessoal é coletado.' },
        {
          type: 'list',
          items: [
            'O jogo não pede permissões de câmera, microfone, localização, contatos ou armazenamento externo.',
            'No modo opcional em rede local (LAN), o tráfego ocorre diretamente entre os aparelhos conectados por IP e porta, sem servidores centrais de coleta.',
          ],
        },
      ],
    },
    {
      id: 'dados-armazenados-no-aparelho',
      heading: 'Dados armazenados no aparelho',
      blocks: [
        {
          type: 'paragraph',
          text: 'Preferências de idioma e ajustes locais de partida ficam guardados apenas no próprio aparelho. Esses dados não são enviados a terceiros e são apagados quando o aplicativo é desinstalado. O backup automático em nuvem fica desativado.',
        },
      ],
    },
    {
      id: 'criancas',
      heading: 'Crianças',
      blocks: [
        {
          type: 'paragraph',
          text: 'Como não há coleta de dados, não há tratamento de dados pessoais de crianças. O jogo não contém anúncios, compras ou comunicação com servidores externos.',
        },
      ],
    },
    {
      id: 'permissoes-e-anuncios',
      heading: 'Permissões e anúncios',
      blocks: [
        {
          type: 'paragraph',
          text: 'O jogo solicita apenas acesso básico à rede para o modo multiplayer local opcional. O aplicativo não exibe anúncios, não usa identificador de publicidade e não oferece compras nem assinaturas.',
        },
      ],
    },
    {
      id: 'alteracoes-nesta-politica',
      heading: 'Alterações nesta política',
      blocks: [
        {
          type: 'paragraph',
          text: 'Mudanças nesta política serão publicadas nesta mesma página com a data da atualização. Mudanças materiais serão informadas na descrição da versão do aplicativo.',
        },
      ],
    },
    {
      id: 'contato',
      heading: 'Contato',
      blocks: [
        { type: 'paragraph', text: 'Dúvidas sobre privacidade:' },
        { type: 'link', label: SITE.emailContato, to: `mailto:${SITE.emailContato}` },
      ],
    },
  ],
};

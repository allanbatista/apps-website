import { SITE } from '../site';
import type { PolicyDocument } from './types';

export const privacyPolicyParaDeMeLigar: PolicyDocument = {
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
          text: 'O aplicativo funciona offline e não coleta, não transmite e não compartilha dados pessoais. Não há cadastro, conta, login, anúncios, compras ou ferramentas de análise.',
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
            'O aplicativo não solicita permissão para ler contatos: a triagem é executada pelo próprio sistema Android, que encaminha ao serviço apenas chamadas de números que não estão salvos na agenda.',
            'O aplicativo não pede permissões de câmera, microfone, localização ou armazenamento externo.',
            'Nenhuma gravação, histórico ou registro de ligação é salvo, transmitido ou processado fora do aparelho.',
            'O aplicativo não se conecta à internet nem envia informações para servidores.',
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
          text: 'A preferência de ativação ou desativação do bloqueio de chamadas fica guardada apenas no próprio aparelho. Essa preferência não sai do dispositivo e é apagada quando o aplicativo é desinstalado. O backup automático em nuvem fica desativado.',
        },
      ],
    },
    {
      id: 'criancas',
      heading: 'Crianças',
      blocks: [
        {
          type: 'paragraph',
          text: 'O aplicativo é um utilitário de bloqueio de chamadas e não é direcionado a crianças. Como não há coleta de dados, não há tratamento de dados de crianças.',
        },
      ],
    },
    {
      id: 'permissoes-e-anuncios',
      heading: 'Permissões e anúncios',
      blocks: [
        {
          type: 'paragraph',
          text: 'O aplicativo usa a permissão de filtro de chamadas do Android (CallScreeningService) para ser escolhido como filtro de chamadas do sistema e rejeitar chamadas de números fora da agenda. O aplicativo não exibe anúncios e não usa identificador de publicidade. Não há compras dentro do aplicativo nem assinaturas.',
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

import { privacyPath } from '@/lib/paths';
import type { App } from '../apps';
import { SITE } from '../site';
import type { PolicyDocument } from './types';

export function createTermsDocument(app: App, contact: string = SITE.emailContato): PolicyDocument {
  const nome = app.nome;

  return {
    id: 'termos-de-uso',
    titulo: 'Termos de Uso',
    data: 'dezembro de 2026',
    idioma: 'Português do Brasil',
    sections: [
      {
        id: 'uso-do-aplicativo',
        heading: 'Uso do aplicativo',
        blocks: [
          {
            type: 'paragraph',
            text: `O ${nome} é um aplicativo gratuito para uso pessoal no aparelho. Ao usar o aplicativo, você concorda com estes termos de uso.`,
          },
        ],
      },
      {
        id: 'gratuidade-e-ausencia-de-anuncios-e-compras',
        heading: 'Gratuidade e ausência de anúncios e compras',
        blocks: [
          {
            type: 'paragraph',
            text: `O ${nome} é gratuito e funciona offline. Não há anúncios nem compras dentro do aplicativo.`,
          },
        ],
      },
      {
        id: 'dados-e-privacidade',
        heading: 'Dados e privacidade',
        blocks: [
          {
            type: 'paragraph',
            text: `O ${nome} não coleta, não transmite e não compartilha dados pessoais. Os detalhes estão na Política de Privacidade do ${nome}:`,
          },
          {
            type: 'link',
            label: `Política de Privacidade do ${nome}`,
            to: privacyPath(app.slug),
          },
        ],
      },
      {
        id: 'propriedade-intelectual',
        heading: 'Propriedade intelectual',
        blocks: [
          {
            type: 'paragraph',
            text: `O aplicativo, incluindo nome, arte, textos, sons e código, pertence ao desenvolvedor. É proibida a cópia, a redistribuição ou a modificação do aplicativo sem autorização.`,
          },
        ],
      },
      {
        id: 'isencoes-e-limitacao-de-responsabilidade',
        heading: 'Isenções e limitação de responsabilidade',
        blocks: [
          {
            type: 'paragraph',
            text: 'O aplicativo é fornecido no estado em que se encontra, sem garantias de disponibilidade ou de adequação a um propósito específico. O desenvolvedor não se responsabiliza por perdas decorrentes do uso do aplicativo.',
          },
        ],
      },
      {
        id: 'alteracoes',
        heading: 'Alterações',
        blocks: [
          {
            type: 'paragraph',
            text: 'Estes termos podem ser atualizados. Mudanças serão publicadas nesta mesma página com a data da atualização.',
          },
        ],
      },
      {
        id: 'contato',
        heading: 'Contato',
        blocks: [
          { type: 'paragraph', text: 'Dúvidas sobre estes termos:' },
          { type: 'link', label: contact, to: `mailto:${contact}` },
        ],
      },
    ],
  };
}

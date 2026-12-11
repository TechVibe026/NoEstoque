import {
  podeGerenciarConfiguracoes,
  normalizarNomeEmpresa,
  validarNomeEmpresa,
  validarLogotipo,
  validarConfiguracoes,
} from './configuracoes.utils';

import {
  DadosEdicaoEmpresa,
  LIMITES_CONFIGURACOES,
} from './configuracoes.models';

describe('Configurações da empresa', () => {
  const dadosValidos: DadosEdicaoEmpresa = {
    nome: 'Mercado Central',
    logotipo: null,
    removerLogotipo: false,
  };

  function criarArquivo(
    tipo: string,
    tamanho = 100,
  ): File {
    return new File(
      [new Uint8Array(tamanho)],
      'logotipo',
      { type: tipo },
    );
  }

  describe('Permissões', () => {
    it('permite gerenciamento pelo dono', () => {
      expect(
        podeGerenciarConfiguracoes('dono'),
      ).toBe(true);
    });

    it('bloqueia gerenciamento pelo gerente', () => {
      expect(
        podeGerenciarConfiguracoes('gerente'),
      ).toBe(false);
    });

    it('bloqueia gerenciamento pelo funcionário', () => {
      expect(
        podeGerenciarConfiguracoes('funcionario'),
      ).toBe(false);
    });
  });

  describe('Nome da empresa', () => {
    it('remove espaços nas extremidades', () => {
      expect(
        normalizarNomeEmpresa('  Mercado Central  '),
      ).toBe('Mercado Central');
    });

    it('normaliza espaços repetidos', () => {
      expect(
        normalizarNomeEmpresa('Mercado   Central'),
      ).toBe('Mercado Central');
    });

    it('aceita um nome válido', () => {
      expect(
        validarNomeEmpresa('Mercado Central'),
      ).toBeNull();
    });

    it('rejeita nome vazio', () => {
      expect(validarNomeEmpresa('')).not.toBeNull();
    });

    it('rejeita nome composto apenas por espaços', () => {
      expect(
        validarNomeEmpresa('   '),
      ).not.toBeNull();
    });

    it('aceita nome com exatamente 120 caracteres', () => {
      expect(
        validarNomeEmpresa('A'.repeat(120)),
      ).toBeNull();
    });

    it('rejeita nome acima do limite', () => {
      expect(
        validarNomeEmpresa('A'.repeat(121)),
      ).not.toBeNull();
    });

    it('aceita nomes com acentos', () => {
      expect(
        validarNomeEmpresa('Comércio São João'),
      ).toBeNull();
    });
  });

  describe('Logotipo', () => {
    it('aceita arquivo declarado como PNG', () => {
      expect(
        validarLogotipo(criarArquivo('image/png')),
      ).toBeNull();
    });

    it('aceita arquivo declarado como JPEG', () => {
      expect(
        validarLogotipo(criarArquivo('image/jpeg')),
      ).toBeNull();
    });

    it('aceita arquivo declarado como WebP', () => {
      expect(
        validarLogotipo(criarArquivo('image/webp')),
      ).toBeNull();
    });

    it('rejeita SVG', () => {
      expect(
        validarLogotipo(criarArquivo('image/svg+xml')),
      ).not.toBeNull();
    });

    it('rejeita PDF', () => {
      expect(
        validarLogotipo(criarArquivo('application/pdf')),
      ).not.toBeNull();
    });

    it('rejeita arquivo sem tipo definido', () => {
      expect(
        validarLogotipo(criarArquivo('')),
      ).not.toBeNull();
    });

    it('rejeita arquivo vazio', () => {
      expect(
        validarLogotipo(criarArquivo('image/png', 0)),
      ).not.toBeNull();
    });

    it('aceita arquivo no limite de 2 MB', () => {
      const arquivo = criarArquivo(
        'image/png',
        LIMITES_CONFIGURACOES.logotipoMaximoBytes,
      );

      expect(validarLogotipo(arquivo)).toBeNull();
    });

    it('rejeita arquivo acima de 2 MB', () => {
      const arquivo = criarArquivo(
        'image/png',
        LIMITES_CONFIGURACOES.logotipoMaximoBytes + 1,
      );

      expect(
        validarLogotipo(arquivo),
      ).not.toBeNull();
    });
  });

  describe('Validação das configurações', () => {
    it('aceita dados válidos do dono', () => {
      expect(
        validarConfiguracoes(dadosValidos, 'dono'),
      ).toBeNull();
    });

    it('rejeita alteração realizada pelo gerente', () => {
      expect(
        validarConfiguracoes(dadosValidos, 'gerente'),
      ).not.toBeNull();
    });

    it('rejeita alteração realizada pelo funcionário', () => {
      expect(
        validarConfiguracoes(dadosValidos, 'funcionario'),
      ).not.toBeNull();
    });

    it('rejeita configurações com nome inválido', () => {
      expect(
        validarConfiguracoes(
          { ...dadosValidos, nome: '' },
          'dono',
        ),
      ).not.toBeNull();
    });

    it('aceita configurações com novo logotipo', () => {
      expect(
        validarConfiguracoes(
          {
            ...dadosValidos,
            logotipo: criarArquivo('image/png'),
          },
          'dono',
        ),
      ).toBeNull();
    });

    it('permite restaurar o logotipo padrão', () => {
      expect(
        validarConfiguracoes(
          {
            ...dadosValidos,
            removerLogotipo: true,
          },
          'dono',
        ),
      ).toBeNull();
    });

    it('rejeita upload e remoção simultâneos', () => {
      expect(
        validarConfiguracoes(
          {
            ...dadosValidos,
            logotipo: criarArquivo('image/png'),
            removerLogotipo: true,
          },
          'dono',
        ),
      ).not.toBeNull();
    });

    it('rejeita configurações com arquivo inválido', () => {
      expect(
        validarConfiguracoes(
          {
            ...dadosValidos,
            logotipo: criarArquivo('application/pdf'),
          },
          'dono',
        ),
      ).not.toBeNull();
    });
  });
});
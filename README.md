# Cálculo em Conexão

Laboratório digital dos dois Trabalhos Semestrais de Cálculo de **Tiago Gabriel Carmelino**, desenvolvidos no UNISAGRADO, em Bauru, em 2026. O site é um projeto acadêmico independente do autor. Os volumes acadêmicos são consultados separadamente.

| Trabalho | Edição | Páginas | Exercícios resolvidos | Ferramentas |
|---|---|---:|---:|---:|
| Introdução ao Cálculo | 2026 | 195 | 170 | 4 |
| Cálculo: Integração com uma Variável | Versão definitiva · 16 de dezembro de 2026 | 232 | 309 | 8 |
| **Total** | | **427** | **479** | **12** |

A **Prof.ª Rosane Maria Lima Araújo** é a docente da disciplina no primeiro trabalho. A **Prof.ª Rosane Maria Lima Araújo** e a **Prof.ª Fátima Regina Lima Ribeiro** são as orientadoras do segundo trabalho.

## Abrir a prévia

Na pasta deste README, execute com Python 3.

```powershell
python testes/servir_previa.py
```

Abra [a prévia do projeto](http://127.0.0.1:8735/calculo-em-conexao/). O servidor local usa o mesmo prefixo de um site de projeto no GitHub Pages. Altere a porta com `--porta`, se precisar. Pressione Ctrl+C para encerrar o servidor. A aplicação usa HTML, CSS, módulos JavaScript nativos e Canvas. A prévia funciona sem etapa de compilação e sem instalar dependências de aplicação.

### Introdução ao Cálculo

- [Função quadrática](index.html#funcao-quadratica), [limites laterais](index.html#aproximacao-limites), [busca binária](index.html#busca-binaria) e [distância de parada](index.html#distancia-parada) são as quatro ferramentas da página inicial.
- Os caminhos mantêm os fragmentos `#funcao-quadratica`, `#aproximacao-limites`, `#busca-binaria` e `#distancia-parada`. O roteiro continua disponível em `#roteiro`.

### Cálculo: Integração com uma Variável

| Módulo | Capítulos do volume definitivo | Entrada |
|---|---|---|
| D1 · Secante e tangente | C01–C02 | [D1](laboratorio/#d1) |
| D2 · Composição e sensibilidade | C02–C05 | [D2](laboratorio/#d2) |
| D3 · Extremos e indeterminações | C06–C07 | [D3](laboratorio/#d3) |
| D4 · Diferencial e erro | C08 | [D4](laboratorio/#d4) |
| I1 · Riemann e acumulação | C09–C10 | [I1](laboratorio/#i1) |
| I2 · Áreas e sinal | C11 | [I2](laboratorio/#i2) |
| I3 · Escolha do método de integração | C12–C14 | [I3](laboratorio/#i3) |
| I4 · Arco e revolução | C15–C17 | [I4](laboratorio/#i4) |

Use as setas nos controles deslizantes. No I4, arraste a vista com mouse ou toque, ajuste os ângulos pelos controles ou use as setas com o gráfico em foco. Cada módulo oferece leituras numéricas e uma tabela.

## Repetir os testes

```powershell
node --test testes/matematica.test.mjs testes/preservacao.test.mjs
```

Para repetir a validação no navegador, inicie a prévia e rode `node testes/navegador.mjs` e `node testes/publicacao.mjs`. O primeiro cobre as interações e a regressão. O segundo abre os oito fragmentos diretamente, confere os créditos e indicadores, captura as telas e registra os dados locais de desempenho. As dependências Playwright e axe-core são exclusivas dos testes.

| Variável | Uso nos testes de navegador |
|---|---|
| `LAB_URL` | Use `http://127.0.0.1:8735/calculo-em-conexao/` para a validação sob o prefixo. |
| `PLAYWRIGHT_PATH` | Caminho da instalação de Playwright quando estiver fora do projeto. |
| `LAB_NAVEGADOR` | Caminho para o executável do Chrome ou Edge. |
| `LAB_NOME_NAVEGADOR` | Rótulo da execução no relatório. |
| `AXE_PATH` | Caminho de `axe.min.js` para ativar a avaliação automatizada de acessibilidade na suíte de publicação. |
| `LAB_CAPTURAS` e `LAB_JSON` | Pasta das capturas e caminho do relatório JSON da suíte de publicação. |

O [relatório de preparação](RELATORIO-DE-PUBLICACAO.md) registra as verificações desta etapa. O [relatório de testes dos módulos](RELATORIO-DE-TESTES.md) descreve as referências matemáticas e os casos de domínio testados.

## Publicação

O GitHub Pages publica o site a partir da raiz da branch `main`. Esta atualização registra a edição definitiva do segundo trabalho. Os oito links da tabela são os destinos dos QR Codes dos módulos. O QR Code geral abre a página inicial. A tag local `restauracao/site-publico-230dff9` identifica a publicação anterior à ampliação do laboratório. [Documentação sobre os endereços de sites de projeto](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

# Relatório de testes · Cálculo em Conexão

**Ampliação local do laboratório digital · 14 de dezembro de 2026**

A implementação segue o plano de ampliação e o Apêndice E do volume de 228 páginas. Os modelos e as referências dos experimentos foram conferidos nos capítulos C01 a C17. Os localizadores de capítulo, seção e exercício aparecem em cada configuração. O módulo D1 aproveita o conjunto de casos e o comportamento da prévia local, usando a mesma interface das demais demonstrações.

## Conferência matemática

Foram executados **16 testes automatizados**. As avaliações usam referências exatas ou tolerâncias explícitas para valores aproximados. A interface foi testada de ponta a ponta com os mesmos casos e com configurações inválidas.

| Módulo | Referências e resultados conferidos |
|---|---|
| D1 | EX-C01-07. Em a = 1, h = 0,5 dá secante 2,5 e h = −0,5 dá 1,5. A tangente tem inclinação 2. Em h = 0 o quociente fica indisponível. O vértice de `abs(x)` tem taxas laterais −1 e 1. |
| D2 | C02 §3.8.1. Em w = 2, q = 5/4, L = 1/16 e L′ = 3/32. O polo w = −2 foi rejeitado. EX-C03-01 dá derivada 168 em w = 1. Foram conferidos também a camada trigonométrica de EX-C04-01 e o fator de propagação da atualização de C05 §6.6.1. |
| D3 | A receita EX-C02-05, analisada pelos critérios de C06, tem máximo 1 250 em q = 25. EX-C06-16 tem inflexão estacionária em x = 0. EX-C06-24 tem mínimo viável em w = 3. Em C07, EX-C07-02 dá 2/3 nas duas direções, EX-C07-09 dá infinitos de sinais opostos e EX-C07-12 converge a zero no infinito. |
| D4 | EX-C08-17. A tangente de √x estima 2,025 em x = 4,1. O valor real é aproximadamente 2,024845673 e o módulo do erro é menor que 0,00015625. EX-C08-22 confirma o resto logarítmico. Foram testados x fora do domínio e o extremo onde a cota de Taylor fica indisponível. |
| I1 | EX-C10-01. Para x² em [0, 1] e dois trechos, as somas no início e no fim são 1/8 e 5/8. A integral vale 1/3. Também foram conferidos o percurso invertido, o mesmo limite nas duas pontas, a constante de integração de C09 e a derivada inexistente no salto de EX-C10-10. |
| I2 | Para y = x em [−1, 1], a integral orientada vale zero e a área vale 1. EX-C11-01 dá integral −16 e área 116/5. PA-055 e PA-056 dão área 9/2. A inversão dos limites troca o sinal da integral, com a mesma área. |
| I3 | EX-C12-17 dá 78 com limites em u iguais a 1 e 5. EX-C12-19 conserva a mudança de sentido do percurso. EX-C13-06 dá 1 − 2/e. Em EX-C14-01 foram verificadas a recomposição e a exclusão dos polos. EX-C14-17 dá 3 ln 2 − 1/4. |
| I4 | A reta do plano dá 3√5, e a poligonal de 16 trechos de EX-C15-09 dá aproximadamente 459,071390 px para um arco de 459,117430 px. O cilindro do plano dá 18π cm³ e 12π cm². Foram conferidos o cone EX-C16-04, a bucha EX-C16-13/EX-C17-07 e as áreas de EX-C17-01 e EX-C17-02. Em EX-C17-06, a malha de oito faces angulares dá aproximadamente 61,22935 cm². O erro fica acima de 0,1% com 40 faces e abaixo com 41. |

## Navegador e regressão

A suíte passou no Chrome 158.0.8127.109 e no Edge 159.0.4402.55. As duas sessões concluíram sem erros JavaScript ou respostas HTTP de erro.

- Os oito módulos foram exercitados com janelas de 1 440 px e 390 px. O I4 teve verificação adicional em 320 px. Foram conferidos seletor, atualização numérica, desenho do gráfico, foco, tabelas, entrada direta por fragmento e navegação entre os volumes.
- A vista 3D mudou ao ajustar os ângulos, arrastar com o mouse, usar as setas no gráfico e simular um gesto de toque. Foram testadas a seção transversal e a mensagem exibida para raios incompatíveis.
- As quatro âncoras do primeiro trabalho foram reabertas. A regressão cobriu o caso afim e constante da quadrática, a aproximação ao ponto excluído, o avanço e a reinicialização da busca e a conversão de velocidade no modelo de frenagem.
- Os quatro blocos HTML de demonstrações, o roteiro, a seção da apostila e o JavaScript antigo foram comparados com o commit base e correspondem integralmente. A página pública retornou HTTP 200 e tinha o mesmo HTML do commit base, normalizadas as quebras de linha. [Commit de referência](https://github.com/TiagoCarmelino/calculo-em-conexao/tree/230dff992715e93de6baf5888c1c67a8af243b3e)
- A inspeção visual abrangeu os oito módulos em desktop e celular emulado, com exame adicional do sólido, da seção transversal e do arco. O I4 usa projeção ortográfica de uma malha em Canvas e oferece os mesmos valores em texto e tabela.

## Reproduzir a conferência

```powershell
node --test testes/matematica.test.mjs
```

Para executar também a suíte de navegador, mantenha o servidor local na porta 8734 e use `node testes/navegador.mjs` com Playwright disponível. O script aceita `PLAYWRIGHT_PATH` para indicar uma instalação de Playwright, `LAB_NAVEGADOR` para indicar o executável do Chrome ou Edge, `LAB_URL` para trocar o endereço local e `LAB_CAPTURAS` para gravar imagens da conferência. Playwright é usado apenas nos testes de interface.

A validação móvel foi feita por emulação. Os modelos interativos usam famílias e parâmetros predefinidos para manter explícitas as hipóteses de cada exemplo. O projeto acadêmico e o site público permanecem no acervo original. Os endereços acima servem à revisão desta cópia local.

# Preparação da publicação · Cálculo em Conexão

**14 de dezembro de 2026 · Candidata local para revisão externa**

A página inicial reúne os dois percursos, com atalhos, créditos e indicadores próprios. Introdução ao Cálculo tem 195 páginas, 170 resoluções e quatro ferramentas. Cálculo: Integração com uma Variável usa o volume revisado de 14 de dezembro de 2026, com 228 páginas, 309 resoluções e oito ferramentas. O acervo apresentado soma **423 páginas, 479 exercícios resolvidos e 12 ferramentas interativas**.

A folha de rosto de Introdução ao Cálculo identifica Rosane como docente da disciplina. O volume revisado de Integração identifica a Prof.ª Rosane Maria Lima Araújo e a Prof.ª Fátima Regina Lima Ribeiro como orientadoras. A autoria dos dois trabalhos é de Tiago Gabriel Carmelino. Os créditos da página, do rodapé e do README seguem esses papéis e descrevem o laboratório como projeto acadêmico independente.

## Verificações realizadas

| Verificação | Resultado |
|---|---|
| Matemática | 16 testes com referências do plano e do volume revisado, cobrindo os oito módulos. Conferidos limites, taxa média, regra da cadeia, indeterminações, diferenciais, área orientada, integração, comprimentos e medidas 3D. |
| Entradas inválidas | Tratamento conferido para h = 0, tangente inexistente, polos, ponto fora do domínio e raios incompatíveis. Incluídos limites invertidos e o salto da derivada da acumulação. |
| Preservação | Cinco testes de impressão SHA-256 sobre os quatro blocos de ferramenta, o JavaScript e o índice originais. A regressão no navegador também passou para parábola e caso afim, limite removível, busca binária e frenagem. |
| GitHub Pages | Teste sob `/calculo-em-conexao/`, com visita direta e independente a cada fragmento de `laboratorio/#d1` a `laboratorio/#i4`. Respostas locais de módulos servidas como JavaScript. Carregamento restrito ao próprio prefixo e navegação entre as obras conferida. |
| Acessibilidade | axe-core 4.14.1 com conjuntos WCAG 2 e 2.1, níveis A/AA. Foram executadas 18 avaliações em cada navegador, compreendendo a página inicial e oito módulos nas duas larguras. Ajustes no contraste dos rótulos antigos eliminaram as ocorrências desses testes. Acesso por teclado, foco, rótulos, tabelas e navegação do gráfico 3D também foram verificados. |
| Responsividade e capturas | Desktop com viewport de 1 440 × 920 e celular emulado com 390 × 844. A página inicial e o I4 também foram conferidos a 320 px. O pacote de revisão contém 18 capturas PNG de página inteira, incluindo as duas da abertura. |
| Desempenho local | Até seis arquivos carregados e 69 206 bytes de corpo codificado por visita ao laboratório. Sem solicitação a serviços externos durante a prévia. No I4 com 72 faces angulares e 64 seções, 30 atualizações da câmera tiveram mediana de 7 ms e percentil 95 de 8 ms entre alteração e dois quadros de animação. |
| Navegadores | Chrome 158.0.8127.109 e Edge 159.0.4402.55. As duas suítes passaram sem erro JavaScript ou resposta HTTP de erro. |

Os tempos são medições locais de prévia, em navegador automatizado. A verificação de celular usou emulação, incluindo um gesto de toque na vista 3D. O teste automatizado de acessibilidade cobre as regras executáveis e os estados percorridos. A inspeção visual foi realizada nas capturas de ambos os formatos.

## Conteúdo e restauração

O commit candidato está na branch local `preparacao/publicacao`. A tag local `restauracao/site-publico-230dff9` aponta para `230dff992715e93de6baf5888c1c67a8af243b3e`, correspondente ao HTML público conferido. O arquivo Git bundle da entrega conserva as duas referências. O endereço público e a branch remota permanecem no estado anterior. [Versão pública de referência](https://github.com/TiagoCarmelino/calculo-em-conexao/tree/230dff992715e93de6baf5888c1c67a8af243b3e)

O ZIP de implementação contém a página inicial, o laboratório, os estilos, o JavaScript, os testes e os documentos de execução e verificação. Para revisão em outra máquina, extraia o ZIP e siga o README. As capturas e os registros de testes acompanham a entrega. Os PDFs acadêmicos foram preservados.


// ========================================
// MEGA TRACKER
// Resultado fixo do concurso 3100
// ========================================

const CONCURSO = 3100;
const DATA_SORTEIO = "01/01/2027";

// Dezenas do resultado informado
const resultadoSorteio = [5, 15, 35, 49, 54, 59];

document.addEventListener("DOMContentLoaded", () => {

    // Elementos da página
    const totalJogos = document.getElementById("totalJogos");
    const totalSorteados = document.getElementById("totalSorteados");
    const melhorResultado = document.getElementById("melhorResultado");

    const concursoNumero = document.getElementById("concursoNumero");
    const dataSorteio = document.getElementById("dataSorteio");

    const dezenasSorteadas = document.getElementById("dezenasSorteadas");
    const resultadosContainer = document.getElementById("resultados");

    const contador = document.getElementById("contador");
    const mensagem = document.getElementById("mensagem");

    // ========================================
    // VALIDAÇÃO DOS DADOS
    // ========================================

    if (typeof jogos === "undefined" || !Array.isArray(jogos)) {
        console.error("Erro: jogos.js não foi carregado corretamente.");
        return;
    }

    if (
        resultadoSorteio.length !== 6 ||
        resultadoSorteio.some(numero =>
            !Number.isInteger(numero) || numero < 1 || numero > 60
        ) ||
        new Set(resultadoSorteio).size !== 6
    ) {
        console.error("Erro: resultado do sorteio inválido.");
        return;
    }

    // ========================================
    // INFORMAÇÕES DO CONCURSO
    // ========================================

    if (concursoNumero) {
        concursoNumero.textContent = CONCURSO;
    }

    if (dataSorteio) {
        dataSorteio.textContent = DATA_SORTEIO;
    }

    // ========================================
    // EXIBIR DEZENAS SORTEADAS
    // ========================================

    const dezenasOrdenadas = [...resultadoSorteio]
        .sort((a, b) => a - b);

    if (dezenasSorteadas) {
        dezenasSorteadas.innerHTML = dezenasOrdenadas
            .map(numero => `
                <span class="bola-sorteada">
                    ${String(numero).padStart(2, "0")}
                </span>
            `)
            .join("");
    }

    // ========================================
    // COMPARAR OS 25 JOGOS
    // ========================================

    const resultados = jogos.map(jogo => {

        const acertos = jogo.numeros
            .filter(numero => resultadoSorteio.includes(numero))
            .sort((a, b) => a - b);

        return {
            id: jogo.id,
            numeros: jogo.numeros,
            acertos: acertos.length,
            dezenasAcertadas: acertos
        };

    });

    // Ordenar do maior para o menor número de acertos
    resultados.sort((a, b) =>
        b.acertos - a.acertos || a.id - b.id
    );

    // ========================================
    // EXIBIR RESULTADOS
    // ========================================

    if (resultadosContainer) {

        resultadosContainer.innerHTML = resultados.map(jogo => {

            const numerosHTML = jogo.numeros
                .map(numero => {
                    const acertou = jogo.dezenasAcertadas.includes(numero);

                    return `
                        <span class="numero-jogo ${acertou ? "acertou" : ""}">
                            ${String(numero).padStart(2, "0")}
                        </span>
                    `;
                })
                .join("");

            return `
                <div class="resultado-jogo">
                    <div class="jogo-cabecalho">
                        <strong>Jogo ${jogo.id}</strong>

                        <span class="acertos">
                            ${jogo.acertos} ${jogo.acertos === 1 ? "acerto" : "acertos"}
                        </span>
                    </div>

                    <div class="numeros-jogo">
                        ${numerosHTML}
                    </div>
                </div>
            `;

        }).join("");

    }

    // ========================================
    // ATUALIZAR INDICADORES
    // ========================================

    if (totalJogos) {
        totalJogos.textContent = jogos.length;
    }

    if (totalSorteados) {
        totalSorteados.textContent = resultados.length;
    }

    if (melhorResultado) {
        melhorResultado.textContent =
            resultados[0]?.acertos ?? 0;
    }

    if (contador) {
        contador.textContent = `${resultados.length} jogos comparados`;
    }

    if (mensagem) {
        mensagem.textContent = "Comparação concluída com sucesso!";
    }

    // ========================================
    // RESUMO NO CONSOLE
    // ========================================

    console.log("Mega Tracker iniciado!");
    console.log("Concurso:", CONCURSO);
    console.log("Data:", DATA_SORTEIO);
    console.log("Dezenas sorteadas:", dezenasOrdenadas);

    console.table(resultados.map(jogo => ({
        Jogo: jogo.id,
        Acertos: jogo.acertos,
        DezenasAcertadas: jogo.dezenasAcertadas.join(", ")
    })));

});

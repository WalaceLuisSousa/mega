
const API_URL =
    "https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena";

const CONCURSO_ALVO = 3100;
const DATA_ALVO = "01/01/2027";
const INTERVALO_CONSULTA = 60000;


// ======================================
// ELEMENTOS HTML
// ======================================

const resultados = document.querySelector("#resultados");
const statusApi = document.querySelector("#statusApi");
const mensagem = document.querySelector("#mensagem");

const totalJogos = document.querySelector("#totalJogos");
const totalSorteados = document.querySelector("#totalSorteados");
const melhorResultado = document.querySelector("#melhorResultado");

const contador = document.querySelector("#contador");
const dezenasSorteadas = document.querySelector("#dezenasSorteadas");

const concursoNumero = document.querySelector("#concursoNumero");
const dataSorteio = document.querySelector("#dataSorteio");


// ======================================
// ESTADO
// ======================================

let numerosSorteados = [];
let ultimoConcursoProcessado = null;
let consultando = false;


// ======================================
// INICIALIZAÇÃO
// ======================================

totalJogos.textContent = jogos.length;

concursoNumero.textContent = CONCURSO_ALVO;
dataSorteio.textContent = "01/01/2027 às 11h";


// ======================================
// FORMATAÇÃO
// ======================================

function formatarNumero(numero) {
    return String(numero).padStart(2, "0");
}


// ======================================
// VALIDAR DEZENAS
// ======================================

function validarResultado(numeros) {

    if (!Array.isArray(numeros)) {
        return false;
    }

    if (numeros.length !== 6) {
        return false;
    }

    if (
        numeros.some(numero =>
            !Number.isInteger(numero) ||
            numero < 1 ||
            numero > 60
        )
    ) {
        return false;
    }

    if (new Set(numeros).size !== 6) {
        return false;
    }

    return true;
}


// ======================================
// VALIDAR DATA DA APURAÇÃO
// ======================================

function validarData(data) {

    // Algumas respostas podem não trazer a data.
    // Nesse caso, a validação do número do concurso continua obrigatória.
    if (!data) {
        return true;
    }

    return data === DATA_ALVO;
}


// ======================================
// EXIBIR DEZENAS SORTEADAS
// ======================================

function exibirDezenas() {

    dezenasSorteadas.innerHTML = "";

    numerosSorteados.forEach(numero => {

        const bola = document.createElement("div");

        bola.className = "bola";
        bola.textContent = formatarNumero(numero);

        dezenasSorteadas.appendChild(bola);

    });

}


// ======================================
// RENDERIZAR OS JOGOS
// ======================================

function renderizarJogos() {

    resultados.innerHTML = "";

    let melhor = 0;

    const premios = {
        quadra: 0,
        quina: 0,
        sena: 0
    };

    jogos.forEach(jogo => {

        const acertos = jogo.numeros.filter(numero =>
            numerosSorteados.includes(numero)
        ).length;

        melhor = Math.max(melhor, acertos);

        if (numerosSorteados.length === 6) {

            if (acertos === 4) premios.quadra++;
            if (acertos === 5) premios.quina++;
            if (acertos === 6) premios.sena++;

        }

        const jogoElement = document.createElement("div");

        jogoElement.className = "jogo";

        if (numerosSorteados.length === 6 && acertos >= 4) {
            jogoElement.classList.add("premiado");
        }

        // Informações do jogo
        const info = document.createElement("div");
        info.className = "jogo-info";

        const nome = document.createElement("strong");
        nome.textContent = `Jogo ${jogo.id}`;

        const resultado = document.createElement("span");
        resultado.className = "acertos";

        resultado.textContent =
            `${acertos} ${acertos === 1 ? "acerto" : "acertos"}`;

        info.append(nome, resultado);

        // Dezenas
        const dezenas = document.createElement("div");
        dezenas.className = "dezenas";

        jogo.numeros.forEach(numero => {

            const bola = document.createElement("div");

            bola.className = "bola";
            bola.textContent = formatarNumero(numero);

            if (numerosSorteados.includes(numero)) {
                bola.classList.add("acertou");
            }

            dezenas.appendChild(bola);

        });

        jogoElement.append(info, dezenas);

        resultados.appendChild(jogoElement);

    });

    melhorResultado.textContent = `${melhor} acertos`;

    if (numerosSorteados.length === 6) {

        mensagem.textContent =
            `Resultado: ${premios.quadra} quadra(s), ` +
            `${premios.quina} quina(s) e ` +
            `${premios.sena} sena(s).`;

    } else {

        mensagem.textContent = "";

    }

}


// ======================================
// ATUALIZAR RESULTADO
// ======================================

function atualizarResultado(numeros) {

    numerosSorteados = [...numeros].sort((a, b) => a - b);

    contador.textContent = "6 de 6";
    totalSorteados.textContent = "6/6";

    exibirDezenas();
    renderizarJogos();

}


// ======================================
// CONSULTAR API
// ======================================

async function buscarResultadoAutomaticamente() {

    if (consultando) {
        return;
    }

    consultando = true;

    try {

        statusApi.textContent =
            `Consultando concurso ${CONCURSO_ALVO}...`;

        const resposta = await fetch(API_URL, {
            method: "GET",
            cache: "no-store",
            headers: {
                "Accept": "application/json"
            }
        });

        if (!resposta.ok) {
            throw new Error(`Erro HTTP ${resposta.status}`);
        }

        const dados = await resposta.json();

        const numeroRecebido = Number(dados.numero);

        // Impedir que outro concurso seja utilizado
        if (numeroRecebido < CONCURSO_ALVO) {

            statusApi.textContent =
                `Concurso atual: ${numeroRecebido}. ` +
                `Aguardando o concurso ${CONCURSO_ALVO}.`;

            return;

        }

        if (numeroRecebido > CONCURSO_ALVO) {

            statusApi.textContent =
                `Atenção: a API retornou o concurso ${numeroRecebido}. ` +
                `O resultado não foi aplicado.`;

            return;

        }

        // Conferir data, caso a API informe esse campo
        if (!validarData(dados.dataApuracao)) {

            statusApi.textContent =
                "A data informada pela API não corresponde à data esperada.";

            return;

        }

        // Conferir existência das dezenas
        if (!Array.isArray(dados.listaDezenas)) {

            statusApi.textContent =
                "O concurso 3100 foi localizado, mas ainda não possui dezenas.";

            return;

        }

        const dezenas = dados.listaDezenas.map(Number);

        if (!validarResultado(dezenas)) {

            statusApi.textContent =
                "O concurso foi localizado, mas as dezenas são inválidas ou incompletas.";

            return;

        }

        // Evitar processamento repetido
        if (ultimoConcursoProcessado === CONCURSO_ALVO) {

            statusApi.textContent =
                `Resultado do concurso ${CONCURSO_ALVO} confirmado.`;

            return;

        }

        // Atualizar os dados
        ultimoConcursoProcessado = CONCURSO_ALVO;

        atualizarResultado(dezenas);

        statusApi.textContent =
            `Resultado oficial recebido - Concurso ${CONCURSO_ALVO}.`;

    } catch (erro) {

        console.error("Erro na consulta da API:", erro);

        statusApi.textContent =
            "Falha na consulta. Uma nova tentativa será realizada.";

    } finally {

        consultando = false;

    }

}


// ======================================
// MONITORAMENTO AUTOMÁTICO
// ======================================

function iniciarConsultaAutomatica() {

    buscarResultadoAutomaticamente();

    setInterval(() => {
        buscarResultadoAutomaticamente();
    }, INTERVALO_CONSULTA);

}


// ======================================
// INICIALIZAÇÃO FINAL
// ======================================

renderizarJogos();

iniciarConsultaAutomatica();

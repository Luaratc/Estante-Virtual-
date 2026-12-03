let pesquisaLivro = document.getElementById("pesquisa-livro");
let btnPesquisar = document.getElementById("btn-pesquisar");
let resultadoPesquisa = document.getElementById("resultados-pesquisa");
let mensagemPesquisa = document.getElementById("mensagem-pesquisa");

let estante = [];

// PESQUISAR LIVROS
function pesquisarLivros() {
    let nomeLivro = pesquisaLivro.value;
    mensagemPesquisa.textContent = "";
    if (nomeLivro == "") {
        mensagemPesquisa.textContent = "Digite o nome de um livro!";
        return;
    }

    fetch("https://openlibrary.org/search.json?q=" + encodeURIComponent(nomeLivro) + "&fields=title,author_name,cover_i&limit=10")
        .then(resposta => {
            if (!resposta.ok) {
                throw new Error("Não foi possível pesquisar os livros. Tente novamente!");
            }

            return resposta.json();
        })
        .then(dados => {
            resultadoPesquisa.innerHTML = "";

            if (dados.docs && dados.docs.length > 0) {

                for (let i = 0; i < dados.docs.length; i++) {
                    let livro = dados.docs[i];

                    let titulo = livro.title;
                    let autor = livro.author_name ? livro.author_name[0] : "Autor desconhecido";

                    let capa = "";

                    if (livro.cover_i) {
                        capa = "https://covers.openlibrary.org/b/id/" + livro.cover_i + "-M.jpg";
                    }

                    let resultado = document.createElement("div");

                    resultado.innerHTML = `
                    ${capa ? `<img src="${capa}" alt="Capa de ${titulo}">` : "<p>Capa indisponível</p>"}

                    <h3>${titulo}</h3>
                     <p>${autor}</p>

                    <select class="categoria-livro">
                    <option value="quero-ler">Quero Ler</option>
                    <option value="lendo">Lendo</option>
                    <option value="lidos">Lidos</option>
                    </select>

                    <button>Adicionar à estante</button>
                    `;

                    let btnAdicionar = resultado.querySelector("button");
                    let selectCategoria = resultado.querySelector("select");

                    btnAdicionar.addEventListener("click", function () {
                        adicionarLivro(titulo, autor, selectCategoria.value, capa);
                    });

                    resultadoPesquisa.appendChild(resultado);
                }

            } else {
                resultadoPesquisa.innerHTML = "<p>Nenhum livro encontrado.</p>";
            }
        })
        .catch(erro => {
            mensagemPesquisa.innerHTML = "<p> Nenhum livro encontrado. Tente outro termo.</p>";
        });
}

//ADICIONAR LIVRO A ESTANTE
function adicionarLivro(titulo, autor, categoria, capa) {

    for (let i = 0; i < estante.length; i++) {
        if (estante[i].titulo.toLowerCase() == titulo.toLowerCase() &&
            estante[i].autor.toLowerCase() == autor.toLowerCase()) {

            mensagemPesquisa.textContent = "Esse livro já está na sua estante!";
            return;
        }
    }

    let livro = {
        titulo: titulo,
        autor: autor,
        categoria: categoria,
        capa: capa
    };

    estante.push(livro);

    salvarEstante();
    mostrarEstante();

    mensagemPesquisa.textContent = "Livro adicionado à estante!";
}

//MOSTRAR LIVROS NA ESTANTE
function mostrarEstante() {
    let queroLer = document.getElementById("quero-ler");
    let lendo = document.getElementById("lendo");
    let lidos = document.getElementById("lidos");

    queroLer.innerHTML = "";
    lendo.innerHTML = "";
    lidos.innerHTML = "";

    for (let i = 0; i < estante.length; i++) {
        let livro = estante[i];
        let conteudo = `
        <div clas="livro">
        <h3>${livro.titulo}</h3>
        <p>${livro.autor}</p>
        ${livro.capa ? `<img src="${livro.capa}" alt="capa de ${livro.titulo}">` : ""}
        <select>
        <option value="quero-ler">Quero ler</option>
        <option value="lendo">Lendo</option>
        <option value="lidos">Lidos</option>
        </select>
        </div> 
        <button onclick="removerLivro(${i})">Remover</button>
        `;

        let elementoLivro = document.createElement("div");
        elementoLivro.innerHTML = conteudo;

        let selectCategoria = elementoLivro.querySelector("select");
        selectCategoria.value = livro.categoria;
        selectCategoria.addEventListener("change", function () {
            alterarCategoria(i, selectCategoria.value);
        });
        if (livro.categoria == "quero-ler") {
            queroLer.appendChild(elementoLivro);
        } else if (livro.categoria == "lendo") {
            lendo.appendChild(elementoLivro);
        } else {
            lidos.appendChild(elementoLivro);
        }
    }
}

//ALTERAR CATEGORIA
function alterarCategoria(indice, categoria) {
    estante[indice].categoria = categoria;
    salvarEstante();
    mostrarEstante();

}

btnPesquisar.addEventListener("click", pesquisarLivros);

//FILTRAR ESTANTE
function filtrarEstante(categoria) {

    let queroLer = document.getElementById("quero-ler").parentElement;
    let lendo = document.getElementById("lendo").parentElement;
    let lidos = document.getElementById("lidos").parentElement;

    if (categoria == "todos") {
        queroLer.style.display = "block";
        lendo.style.display = "block";
        lidos.style.display = "block";

    } else {
        queroLer.style.display = "none";
        lendo.style.display = "none";
        lidos.style.display = "none";

        if (categoria == "quero-ler") {
            queroLer.style.display = "block";
        } else if (categoria == "lendo") {
            lendo.style.display = "block";
        } else {
            lidos.style.display = "block";
        }
    }
}

//local storage
function salvarEstante() {
    localStorage.setItem("minha estante", JSON.stringify(estante));
}

function carregarEstante() {
    let livrosSalvos = localStorage.getItem("minha estante");

    if (livrosSalvos !== null) {
        estante = JSON.parse(livrosSalvos);

    }
    mostrarEstante();
}

function removerLivro(indice) {
    estante.splice(indice, 1);

    salvarEstante();
    mostrarEstante();

}

carregarEstante();
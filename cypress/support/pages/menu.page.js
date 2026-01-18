// ============================
// MENU.page.js (Page Object)
// Responsável por ações na tela de Menu:
// - Abrir a aplicação
// - Selecionar 3 cafés distintos
// - Validar e aceitar a promoção (Mocha por $4)
// - Salvar dados no Cypress.env para validações futuras
// ============================

// Mapeamento de seletores dos cafés usando data-cy
const CAFE_ESPRESSO = '[data-cy="Espresso"]'
const CAFE_ESPRESSO_MACCHIATO = '[data-cy="Espresso-Macchiato"]'
const CAFE_CAPPUCINO = '[data-cy="Cappuccino"]'
const CAFE_MOCHA = '[data-cy="Mocha"]'
const CAFE_FLAT_WHITE = '[data-cy="Flat-White"]'
const CAFE_AMERICANO = '[data-cy="Americano"]'
const CAFE_LATTE = '[data-cy="Cafe-Latte"]'
const CAFE_ESPRESSO_PANNA = '[data-cy="Espresso-Con Panna"]'
const CAFE_BREVE = '[data-cy="Cafe-Breve"]'

// Elementos do modal de promoção
const OFERTA_TEXTO = '.promo > span'
const BOTAO_ACEITAR_OFERTA = '.promo button.yes'
const OFERTA_CONTAINER = "div.promo";
const TEXTO_MODAL = "It's your lucky day! Get an extra cup of Mocha for $4.";

// Mapa que relaciona o nome do café (string usada no fluxo) ao seletor CSS correspondente
const cafeSeletores = {
    "Espresso": CAFE_ESPRESSO,
    "Espresso-Macchiato": CAFE_ESPRESSO_MACCHIATO,
    "Cappuccino": CAFE_CAPPUCINO,
    "Mocha": CAFE_MOCHA,
    "Flat-White": CAFE_FLAT_WHITE,
    "Americano": CAFE_AMERICANO,
    "Cafe-Latte": CAFE_LATTE,
    "Espresso-Con Panna": CAFE_ESPRESSO_PANNA,
    "Cafe-Breve": CAFE_BREVE,
};

class Menu {

    // Abre a aplicação usando baseUrl do Cypress
    // e valida a URL como evidência de navegação correta
    abrirMenu() {
        cy.visit("/");
        cy.url().should("include", "coffee-cart.app");
    }

    // Retorna o seletor do café pelo nome (string)
    // Se o nome não estiver mapeado, falha imediatamente com erro claro.
    pegarSeletorCafePorNome(nome) {
        const seletor = cafeSeletores[nome];
        if (!seletor) {
            throw new Error(
                `Café "${nome}" não está mapeado em cafeSeletores. Verifique nomes e seletores.`
            );
        }
        return seletor;
    }

    // Adiciona um café no carrinho a partir do nome:
    // - resolve seletor via mapa
    // - garante visibilidade (evita clicar antes de renderizar)
    // - clica no item
    adicionarCafe(nome) {
        const seletor = this.pegarSeletorCafePorNome(nome);
        cy.get(seletor).should("be.visible").click();
    }

    /**
   * Seleciona 3 cafés distintos de forma aleatória
   * Usa dados vindos do cypress.env.json (cafesSchema)
   * Salva no Cypress.env para uso em outras pages
   */
    adicionarTresCafesDiferentes() {
        const schema = Cypress.env("cafesSchema");
        // Validação defensiva para evitar erro silencioso caso o schema não exista
        if (!schema || typeof schema !== "object") {
            throw new Error(
                "cafesSchema não encontrado no cypress.env.json. Adicione { cafesSchema: { ... } }"
            );
        }
        
        
        // Só considera cafés que existam no schema E estejam mapeados em cafeSeletores
        // Isso impede selecionar um café que tenha preço mas não tenha seletor (ou vice-versa).
        const nomeTodosCafes = Object.keys(schema).filter((nome) => cafeSeletores[nome]);

        if (nomeTodosCafes.length < 3) {
            throw new Error("Você precisa ter pelo menos 3 cafés válidos.");
        }

        // Escolha aleatória de 3 cafés distintos
        const nomesSelecionados = [];
        while (nomesSelecionados.length < 3) {
            const idx = Math.floor(Math.random() * nomeTodosCafes.length);
            const nome = nomeTodosCafes[idx];
            if (!nomesSelecionados.includes(nome)) nomesSelecionados.push(nome);
        }

        // Monta estrutura que será usada no Carrinho para validar itens e total
        const itensSelecionados = nomesSelecionados.map((nome) => ({
            nome,
            preco: Number(schema[nome]),
        }));

        Cypress.env("cafesSelecionados", itensSelecionados);
        Cypress.env("subtotalEsperado",itensSelecionados.reduce((acc, item) => acc + item.preco, 0));

        // Persistência em memória (Cypress.env) para reutilização em outras pages/steps

        // Adiciona efetivamente os cafés na UI
        nomesSelecionados.forEach((nome) => this.adicionarCafe(nome));
    }

    // Retorna o elemento do texto do modal
    modalTextoOferta() {
        return cy.get(OFERTA_TEXTO)
    }

    // Retorna o botão de aceitar oferta
    botaoAceitarOferta() {
        return cy.get(BOTAO_ACEITAR_OFERTA)
    }

    // Valida e aceita a oferta obrigatória (Mocha por $4)
    // Também salva o valor da oferta no Cypress.env para cálculo do total no carrinho.
    checarAceitarOferta() {
        cy.get(OFERTA_CONTAINER).should("be.visible");
        cy.get(OFERTA_CONTAINER).should("contain.text", "Mocha").and("contain.text", "$4");
        this.modalTextoOferta().should("contain.text", TEXTO_MODAL);
        this.botaoAceitarOferta().should("be.visible").click();
        Cypress.env("precoOfertaMocha", 4);

        // Após aceitar, o modal deve desaparecer
        cy.get(OFERTA_CONTAINER).should("not.exist");
    }
}

export default new Menu();
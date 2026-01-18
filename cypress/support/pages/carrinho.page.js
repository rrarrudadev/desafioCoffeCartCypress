// ============================
// CARRINHO.page.js (Page Object)
// Responsável por ações e validações no Carrinho:
// - Abrir carrinho
// - Validar cafés selecionados
// - Validar presença da oferta (Mocha com desconto)
// - Validar total (subtotal + oferta)
// - Remover um item (sem remover o Mocha)
// - Ir para checkout (abrir modal de pagamento)
// ============================

import { MODAL_PAGAMENTO } from "../locators/paymentModal.locators";
// Import do objeto de locators do modal de pagamento (centraliza seletores e melhora manutenção)

// Seletores principais do carrinho
const BOTAO_CART = 'a[aria-label="Cart page"]';  // botão/ícone de carrinho
const BOTAO_REMOVER_CAFE = 'button[aria-label^="Remove all"]'; // botões "Remove all" (um por item)
const BOTAO_CHECKOUT = 'button[data-test="checkout"]' // botão "Total:" que abre o modal de pagamento

class Carrinho {

    // Entra no carrinho e valida que a página carregou corretamente
    abrirCarrinho() {
        cy.get(BOTAO_CART).should("be.visible").and("contain.text", "cart").click();
        cy.url().should("include", "/cart");
        cy.contains("Total:").should("be.visible");
        cy.get("div.list").should("be.visible");
    }

    // Normaliza nomes com hífen (Cafe-Latte) para o formato exibido no carrinho (Cafe Latte)
    normalizarNomeParaCarrinho(nome) {
        return nome.replace(/-/g, " ");
    }

    // Confirma que os cafés escolhidos no Menu aparecem no carrinho
    confirmarCafesSelecionadosCarrinho() {
        const selecionados = Cypress.env("cafesSelecionados") || [];

        // Assertion defensiva: se não existe seleção, falha com mensagem clara
        expect(selecionados.length, "cafesSelecionados").to.be.greaterThan(0);

        cy.get("div.list")
            .should("be.visible")
            .within(() => {
                selecionados.forEach((item) => {
                    const nomeVisivel = this.normalizarNomeParaCarrinho(item.nome);
                    // Verifica se o item está presente em algum li do carrinho
                    cy.contains(nomeVisivel).should("exist");
                });
            });
    }

    // valida apenas a presença do item (Discounted) Mocha no carrinho
    // o total já valida a regra da Oferta obrigatória
    confirmarOfertaMochaCarrinho() {
        cy.get("div.list").should("be.visible").within(() => {
            cy.contains("li.list-item", "(Discounted) Mocha").should("exist");
        });
    }

    // Extrai valor numérico a partir de texto do total
    // Exemplo: "Total: $39.00" -> 39.00
    extrairValor(texto) {
        const match = texto.match(/\$([0-9]+(\.[0-9]{2})?)/);
        if (!match)
            throw new Error(`Não consegui extrair valor do texto: "${texto}"`);
        return Number(match[1]);
    }

    // Validação principal
    // Total exibido = soma dos 3 cafés selecionados + valor da oferta (Mocha $4)
    confirmarTotalMatchEsperados() {
        const selecionados = Cypress.env("cafesSelecionados") || [];
        expect(selecionados.length, "cafesSelecionados").to.be.greaterThan(0);

        // Subtotal baseado nos preços (schema)
        const subtotal = selecionados.reduce(
            (acc, item) => acc + Number(item.preco),
            0,
        );

        // Preço da oferta salvo no Menu ao aceitar o modal
        const precoOferta = Number(Cypress.env("precoOfertaMocha") || 4);

        const totalEsperado = subtotal + precoOferta;

        // Lê o texto "Total: $xx.xx", extrai número e compara
        cy.contains("Total:").should("be.visible").invoke("text").then((textoTotal) => {
            const totalUi = this.extrairValor(textoTotal);
            expect(totalUi).to.eq(totalEsperado);
        });
    }

    // Centraliza todas as validações do carrinho
    validarCarrinhoEValores() {
        this.confirmarCafesSelecionadosCarrinho();
        this.confirmarOfertaMochaCarrinho();
        this.confirmarTotalMatchEsperados();
    }

    // Remove um item do carrinho (exceto Mocha), garantindo que a oferta permaneça
    removerItemCarrinho() {
        // Antes de alterar o carrinho, valida que está tudo correto
        this.validarCarrinhoEValores()

        cy.get("div.list").should("be.visible").within(() => {
             // Busca todos os botões "Remove all"
            cy.get(BOTAO_REMOVER_CAFE).then(($btns) => {
                // Escolhe um botão que NÃO seja o do Mocha (para manter oferta)
                const botaoClicavel = [...$btns].find(
                    (btn) => !btn.getAttribute("aria-label").includes("Mocha"),
                );

                if (!botaoClicavel) {
                    throw new Error(
                        "Não encontrei um botão 'Remove all' para remover um item diferente de Mocha.",
                    );
                }

                cy.wrap(botaoClicavel).click();
            });
        });

        cy.contains("Total:").should("be.visible");
    }

    // Clica no botão Total/Checkout e valida que o modal de pagamento abriu
    clickTotalDoCarrinho() {
        // 1) Garante que está na página do carrinho e carregada
        cy.url().should("include", "/cart");
        cy.contains("Total:").should("be.visible");
        cy.get("div.list").should("be.visible");

        // 2) Clica no botão que abre o modal de pagamento
        cy.get(BOTAO_CHECKOUT)
            .should("be.visible")
            .and("be.enabled")
            .and("contain.text", "Total:")
            .click();

        // 3) Valida modal aberto via locators centralizados
        cy.get(MODAL_PAGAMENTO.container).should("be.visible");
        cy.get(MODAL_PAGAMENTO.content)
            .should("be.visible")
            .and("contain.text", MODAL_PAGAMENTO.textoTitulo);
    }

}

export default new Carrinho();

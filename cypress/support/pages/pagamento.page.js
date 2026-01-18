// ============================
// PAGAMENTO.page.js (Page Object)
// Responsável pelo modal de pagamento:
// - Validar modal aberto e pronto
// - Preencher nome e email
// - Submeter pagamento
// - Validar mensagem de sucesso (snackbar)
// ============================


import { MODAL_PAGAMENTO } from "../locators/paymentModal.locators";
// Import do mapa de seletores do modal (centralização de locators)

class Pagamento {

    // Valida que o modal de pagamento está aberto e pronto para interação
    // (evita flakiness: garante inputs e botão habilitados antes de digitar/clicar)
    validarModalPagamentoAberto() {
        cy.get(MODAL_PAGAMENTO.container).should("be.visible");
        cy.get(MODAL_PAGAMENTO.content).should("be.visible").and("contain.text", MODAL_PAGAMENTO.textoTitulo);

        // Dentro do modal: garante inputs e botão prontos
        cy.get(MODAL_PAGAMENTO.content).within(() => {
            cy.get(MODAL_PAGAMENTO.nameInput).should("be.visible").and("be.enabled");
            cy.get(MODAL_PAGAMENTO.emailInput).should("be.visible").and("be.enabled");
            cy.get(MODAL_PAGAMENTO.botaoSubmit).should("be.visible").and("be.enabled").and("contain.text", "Submit");
        });
    }

    // Preenche dados do pagamento:
    // - Nome vem do Cypress.env('paymentName')
    // - Email dinâmico para evitar conflitos/reuso
    preencherDetalhesPagamento() {
        this.validarModalPagamentoAberto();
        const nome = Cypress.env('paymentName');
        const emailDinamico = `teste_${Date.now()}@email.com`;

        cy.get(MODAL_PAGAMENTO.content).within(() => {
            cy.get(MODAL_PAGAMENTO.nameInput)
                .clear()
                .type(nome)
                .should("have.value", nome);

            cy.get(MODAL_PAGAMENTO.emailInput)
                .clear()
                .type(emailDinamico)
                .should("have.value", emailDinamico);
        });
    }
    
    // Clica em Submit para finalizar o pagamento
    enviarPagamento() {
        this.validarModalPagamentoAberto();

        cy.get(MODAL_PAGAMENTO.content).within(() => {
            cy.get(MODAL_PAGAMENTO.botaoSubmit).should("be.enabled").click();
        });
    }

    // Valida a mensagem de sucesso final
    validarMensagemSucesso() {
        cy.get(MODAL_PAGAMENTO.successSnackbar)
            .should("be.visible")
            .and("contain.text", "Thanks for your purchase")
            .and("contain.text", "Please check your email");
    }

}

export default new Pagamento();

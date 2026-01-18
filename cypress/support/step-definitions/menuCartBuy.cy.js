import { Given, When, Then, And } from "cypress-cucumber-preprocessor/steps"
import Menu from "../pages/menu.page"
import Carrinho from "../pages/carrinho.page"
import Pagamento from "../pages/pagamento.page"

Given('que o usuario esta na pagina de menu', () => {
    Menu.abrirMenu()
})
When('o usuario seleciona 3 cafes diferentes', () => {
    Menu.adicionarTresCafesDiferentes()
})
And('o usuario aceita a oferta promocional de Mocha', () => {
    Menu.checarAceitarOferta()
})
And('o usuario acessa o carrinho', () => {
    Carrinho.abrirCarrinho()
})
And('o usuario remove um item do carrinho', () => {
    Carrinho.removerItemCarrinho()
})
And('o usuario clica no botao Total', () => {
    Carrinho.clickTotalDoCarrinho()
})
And('o usuario informa seus dados de pagamento', () => {
    Pagamento.preencherDetalhesPagamento()
})
And('clica no botao Submit finalizar a compra', () => {
    Pagamento.enviarPagamento()
})
Then('o usuario deve ver a confirmacao de compra com sucesso', () => { 
    Pagamento.validarMensagemSucesso()
})
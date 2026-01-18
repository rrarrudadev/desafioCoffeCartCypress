#utf-8
#language: pt

Funcionalidade: Compra de cafés no Coffee Cart

    Cenário: Realizar pagamento de 3 cafes com utilizando o carrinho
        Dado que o usuario esta na pagina de menu
        Quando o usuario seleciona 3 cafes diferentes
        E o usuario aceita a oferta promocional de Mocha
        E o usuario acessa o carrinho
        E o usuario remove um item do carrinho
        E o usuario clica no botao Total
        E o usuario informa seus dados de pagamento
        E clica no botao Submit finalizar a compra
        Entao o usuario deve ver a confirmacao de compra com sucesso
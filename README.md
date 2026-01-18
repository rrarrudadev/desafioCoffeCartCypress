# Coffee Cart – E2E Automation (Cypress + Cucumber + POM)

Projeto de automação E2E desenvolvido como desafio técnico utilizando:

- Cypress
- Cucumber (BDD)
- Page Object Model (POM)

## Cenário automatizado

1. Acessar o site Coffee Cart  
2. Selecionar 3 cafés diferentes (aleatórios)  
3. Validar e aceitar a oferta de Mocha por $4  
4. Acessar o carrinho  
5. Validar os itens e o valor total  
6. Remover um item do carrinho  
7. Realizar o checkout  
8. Preencher dados de pagamento  
9. Validar mensagem de sucesso  

## Estrutura

    cypress/
    ├─ e2e/
    │ ├─ features
    ├─ support/
    │ ├─ step_definitions/
    │ ├─ pages/
    │ ├─ locators/

## Executar o projeto

```bash
npm install
npx cypress open
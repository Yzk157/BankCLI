// Módulos externos
const inquirerImport = require('inquirer');
const inquirer = inquirerImport.default || inquirerImport;
const chalk = require('chalk');

// Módulo interno do Node.js 
const fs = require('fs');
const accountsDir = 'Accounts';

console.log('Iniciamos o Accounts');

operations();

// Menu principal com as opções do usuário
function operations() {
  inquirer
    .prompt([
      {
        type: 'select',
        name: 'action',
        message: 'Selecione a opção:',
        choices: ['Criar Conta', 'Consultar Saldo', 'Depositar', 'Sacar', 'Sair'],
      },
    ])
    .then((answer) => {
      const action = answer.action;

      if (action === 'Criar Conta') {
        return createAccount();
      }

      if (action === 'Consultar Saldo') {
        return consultBalance();
      }

      if (action === 'Depositar') {
        return deposit();
      }

      if (action === 'Sacar') {
        return withdraw();
      }

      if (action === 'Sair') {
        return exitProgram();
      }
    })
    .catch((err) => console.log(err));
}

// Cria a pasta de contas se ainda não exstir
function ensureAccountsFolder() {
  if (!fs.existsSync(accountsDir)) {
    fs.mkdirSync(accountsDir);
  }
}

// Retorna o caminho do arquivo da conta
function getAccountFilePath(accountName) {
  return `${accountsDir}/${accountName}.json`;
}

// Verifica se a conta existe
function accountExists(accountName) {
  return fs.existsSync(getAccountFilePath(accountName));
}

// Carrega a conta do arquivo JSON
function loadAccount(accountName) {
  const filePath = getAccountFilePath(accountName);
  const accountJson = fs.readFileSync(filePath, { encoding: 'utf-8' });
  return JSON.parse(accountJson);
}

// Salva a conta no arquivo JSON
function saveAccount(accountName, accountData) {
  const filePath = getAccountFilePath(accountName);
  fs.writeFileSync(filePath, JSON.stringify(accountData, null, 2));
}

// Cria uma nova conta bancária
function createAccount() {
  inquirer
    .prompt([
      {
        name: 'accountName',
        message: 'Digite um nome para sua conta: ',
      },
      {
        name: 'fullName',
        message: 'Digite seu nome completo: ',
      },
      {
        name: 'cpf',
        message: 'Digite seu CPF: ',
      },
      {
        name: 'age',
        message: 'Informe sua idade: ',
      },
      {
        name: 'birthDate',
        message: 'Informe sua data de nascimento: ',
      },
      {
        name: 'password',
        message: 'Crie sua senha: ',
        type: 'password',
        mask: '*',
      },
    ])
    .then((res) => {
      const accountName = res.accountName;
      ensureAccountsFolder();

      if (accountExists(accountName)) {
        console.log(chalk.bgRed.black('Este nome de conta já existe!')); 
        return operations();
      }

      const accountData = {
        name: res.fullName,
        cpf: res.cpf,
        age: res.age,
        birthDate: res.birthDate,
        password: res.password,
        balance: 0,
      };

      saveAccount(accountName, accountData);
      console.log(chalk.bgGreen.black(`Conta criada com sucesso! Bem-vindo, ${res.fullName}.`));
      operations();
    })
    .catch((err) => console.log(err));
}

// Deposita valor na conta informada
function deposit() {
  inquirer
    .prompt([
      {
        name: 'accountName',
        message: 'Qual o nome da sua conta?',
      },
      {
        name: 'amount',
        message: 'Quanto deseja depositar?',
      },
    ])
    .then((answer) => {
      const accountName = answer.accountName;
      const amount = Number(answer.amount);

      if (!accountExists(accountName)) {
        console.log(chalk.bgRed.black('Conta não encontrada.')); 
        return operations();
      }

      if (Number.isNaN(amount) || amount <= 0) {
        console.log(chalk.bgRed.black('Informe um valor de depósito válido.'));
        return operations();
      }

      const account = loadAccount(accountName);
      account.balance += amount;
      saveAccount(accountName, account);

      console.log(chalk.bgGreen.black(`Depósito realizado com sucesso! Saldo atual: R$ ${account.balance.toFixed(2)}`));
      operations();
    })
    .catch((err) => console.log(err));
}

// Retira valor da conta informada
function withdraw() {
  inquirer
    .prompt([
      {
        name: 'accountName',
        message: 'Qual o nome da sua conta?',
      },
      {
        name: 'amount',
        message: 'Quanto deseja sacar?',
      },
    ])
    .then((answer) => {
      const accountName = answer.accountName;
      const amount = Number(answer.amount);

      if (!accountExists(accountName)) {
        console.log(chalk.bgRed.black('Conta não encontrada.')); 
        return operations();
      }

      if (Number.isNaN(amount) || amount <= 0) {
        console.log(chalk.bgRed.black('Informe um valor de saque válido.'));
        return operations();
      }

      const account = loadAccount(accountName);

      if (amount > account.balance) {
        console.log(chalk.bgRed.black('Saldo insuficiente.')); 
        return operations();
      }

      account.balance -= amount;
      saveAccount(accountName, account);

      console.log(chalk.bgGreen.black(`Saque realizado com sucesso! Saldo atual: R$ ${account.balance.toFixed(2)}`));
      operations();
    })
    .catch((err) => console.log(err));
}

// Consulta o saldo de uma conta existente
function consultBalance() {
  inquirer
    .prompt([
      {
        name: 'accountName',
        message: 'Qual o nome da sua conta?',
      },
    ])
    .then((answer) => {
      const accountName = answer.accountName;

      if (!accountExists(accountName)) {
        console.log(chalk.bgRed.black('Conta não encontrada.')); 
        return operations();
      }

      const account = loadAccount(accountName);
      console.log(chalk.bgBlue.black(`Saldo atual: R$ ${account.balance.toFixed(2)}`));
      operations();
    })
    .catch((err) => console.log(err));
}

// Encerra o programa
function exitProgram() {
  console.log('Encerrando o sistema...');
  setTimeout(() => {
    process.exit();
  }, 2000);
}

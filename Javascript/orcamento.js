// Classes
class Orcamento {
    constructor(dados) {
        this.id = this.gerarId();
        this.dataCriacao = new Date();
        this.nome = dados.nome;
        this.email = dados.email;
        this.telefone = dados.telefone;
        this.documento = dados.documento;
        this.endereco = dados.endereco;
        this.produto = dados.produto;
        this.quantidade = dados.quantidade;
        this.unidade = dados.unidade;
        this.personalizacao = dados.personalizacao;
        this.prazo = dados.prazo;
        this.mensagem = dados.mensagem;
        this.status = 'pendente';
    }

    // Método para gerar ID único
    gerarId() {
        return 'ORC_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Método para validar dados
    validar() {
        const erros = [];

        // Strings - validação de campos obrigatórios
        const camposObrigatorios = ['nome', 'email', 'telefone', 'documento', 'endereco', 'produto', 'quantidade'];
        camposObrigatorios.forEach(campo => {
            if (!this[campo] || this[campo].toString().trim() === '') {
                erros.push(`O campo ${campo} é obrigatório`);
            }
        });

        // Estrutura de decisão - validação de email
        if (this.email && !this.validarEmail(this.email)) {
            erros.push('E-mail inválido');
        }

        // Validação de telefone
        if (this.telefone && !this.validarTelefone(this.telefone)) {
            erros.push('Telefone inválido');
        }

        return erros;
    }

    // Métodos de validação com Strings
    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    validarTelefone(telefone) {
        const regex = /^\(?\d{2}\)?[\s-]?\d{4,5}-?\d{4}$/;
        return regex.test(telefone);
    }

    // Método para formatar dados
    formatarParaExibicao() {
        return {
            id: this.id,
            data: this.dataCriacao.toLocaleDateString('pt-BR'),
            cliente: this.nome,
            produto: this.produto,
            quantidade: `${this.quantidade} ${this.unidade}`,
            status: this.status
        };
    }
}

class GerenciadorOrcamentos {
    constructor() {
        this.orcamentos = this.carregarDoLocalStorage();
    }

    // Array - métodos para gerenciar orçamentos
    adicionarOrcamento(dados) {
        const novoOrcamento = new Orcamento(dados);
        const erros = novoOrcamento.validar();

        if (erros.length > 0) {
            return { sucesso: false, erros };
        }

        this.orcamentos.push(novoOrcamento);
        this.salvarNoLocalStorage();
        return { sucesso: true, orcamento: novoOrcamento };
    }

    // Métodos de array: find, filter, map
    buscarPorId(id) {
        return this.orcamentos.find(orcamento => orcamento.id === id);
    }

    filtrarPorStatus(status) {
        return this.orcamentos.filter(orcamento => orcamento.status === status);
    }

    listarOrcamentos() {
        return this.orcamentos.map(orcamento => orcamento.formatarParaExibicao());
    }

    // Estrutura de repetição - atualizar múltiplos orçamentos
    atualizarStatus(ids, novoStatus) {
        ids.forEach(id => {
            const orcamento = this.buscarPorId(id);
            if (orcamento) {
                orcamento.status = novoStatus;
            }
        });
        this.salvarNoLocalStorage();
    }

    // LocalStorage methods
    salvarNoLocalStorage() {
        localStorage.setItem('ecobytes_orcamentos', JSON.stringify(this.orcamentos));
    }

    carregarDoLocalStorage() {
        const dados = localStorage.getItem('ecobytes_orcamentos');
        if (!dados) return [];

        try {
            const parsed = JSON.parse(dados);
            return parsed.map(dado => {
                const orcamento = new Orcamento(dado);
                orcamento.id = dado.id;
                orcamento.dataCriacao = new Date(dado.dataCriacao);
                orcamento.status = dado.status;
                return orcamento;
            });
        } catch (error) {
            console.error('Erro ao carregar orçamentos:', error);
            return [];
        }
    }
}

// Manipulação do DOM
class FormularioOrcamento {
    constructor() {
        this.gerenciador = new GerenciadorOrcamentos();
        this.form = document.getElementById('formOrcamento');
        this.produtoSelect = document.getElementById('produto');
        this.unidadeSelect = document.getElementById('unidade');
        this.unidadeInfo = document.getElementById('unidadeInfo');
        this.init();
    }

    init() {
        this.configurarEventListeners();
        this.atualizarUnidadeInfo();
    }

    configurarEventListeners() {
        // Event listener para o select de produto
        this.produtoSelect.addEventListener('change', () => {
            this.atualizarUnidadeInfo();
        });

        // Event listener para o formulário
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processarFormulario();
        });

        // Event listener para máscaras de input
        this.aplicarMascaras();
    }

    // Strings - métodos para formatação
    aplicarMascaras() {
        const telefoneInput = document.getElementById('telefone');
        const documentoInput = document.getElementById('documento');

        telefoneInput.addEventListener('input', (e) => {
            e.target.value = this.formatarTelefone(e.target.value);
        });

        documentoInput.addEventListener('input', (e) => {
            e.target.value = this.formatarDocumento(e.target.value);
        });
    }

    formatarTelefone(telefone) {
        // Remove tudo que não é número
        const numeros = telefone.replace(/\D/g, '');

        // Estrutura de decisão - formata baseado no tamanho
        if (numeros.length <= 11) {
            return numeros.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        }
        return telefone;
    }

    formatarDocumento(documento) {
        const numeros = documento.replace(/\D/g, '');

        // Estrutura de decisão - CPF ou CNPJ
        if (numeros.length <= 11) {
            return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
        } else {
            return numeros.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
        }
    }

    // Atualizar informações de unidade baseado no produto selecionado
    atualizarUnidadeInfo() {
        const produto = this.produtoSelect.value;
        const produtosPorKg = ['sacolas', 'embalagens', 'caixas-empacotamento', 'embalagens-secundarias', 'embalagens-plasticas'];
        const produtosPorPacote = ['copos', 'canudos', 'pratos', 'talheres', 'potes'];

        // Estrutura de decisão
        if (produtosPorKg.includes(produto)) {
            this.unidadeInfo.textContent = 'Produto vendido por Kg';
            this.atualizarOpcoesUnidade(['kg'], 'kg');
        } else if (produtosPorPacote.includes(produto)) {
            this.unidadeInfo.textContent = 'Produto vendido em pacotes de 100 unidades';
            this.atualizarOpcoesUnidade(['pacotes'], 'pacotes');
        } else {
            this.unidadeInfo.textContent = 'Selecione a unidade de medida';
            this.atualizarOpcoesUnidade(['kg', 'pacotes', 'unidades', 'caixas'], 'unidades');
        }
    }

    // Array - métodos para atualizar opções do select
    atualizarOpcoesUnidade(opcoes, valorPadrao) {
        // Limpa opções atuais
        while (this.unidadeSelect.firstChild) {
            this.unidadeSelect.removeChild(this.unidadeSelect.firstChild);
        }

        // Objetos - mapeamento de opções
        const opcoesMap = {
            'kg': { valor: 'kg', texto: 'Quilogramas (Kg)' },
            'pacotes': { valor: 'pacotes', texto: 'Pacotes (100 un)' },
            'unidades': { valor: 'unidades', texto: 'Unidades' },
            'caixas': { valor: 'caixas', texto: 'Caixas' }
        };

        // Adiciona novas opções
        opcoes.forEach(opcao => {
            const option = document.createElement('option');
            option.value = opcoesMap[opcao].valor;
            option.textContent = opcoesMap[opcao].texto;
            this.unidadeSelect.appendChild(option);
        });

        this.unidadeSelect.value = valorPadrao;
    }

    // Processar envio do formulário
    processarFormulario() {
        const dados = this.coletarDadosFormulario();
        const resultado = this.gerenciador.adicionarOrcamento(dados);

        if (resultado.sucesso) {
            this.mostrarSucesso(resultado.orcamento);
            this.form.reset();
            this.atualizarUnidadeInfo();
        } else {
            this.mostrarErros(resultado.erros);
        }
    }

    // Coletar dados do formulário
    coletarDadosFormulario() {
        const formData = new FormData(this.form);
        
        // Converter FormData para objeto
        const dados = {};
        for (let [key, value] of formData.entries()) {
            dados[key] = value;
        }

        return dados;
    }

    // Mostrar mensagem de sucesso
    mostrarSucesso(orcamento) {
        this.limparMensagens();

        const mensagemSucesso = document.createElement('div');
        mensagemSucesso.className = 'mensagem-sucesso';
        mensagemSucesso.innerHTML = `
            <div style="background: #C6F6D5; border: 2px solid #38A169; border-radius: 8px; padding: 16px; margin: 16px 0;">
                <h4 style="color: #22543D; margin: 0 0 8px 0;">
                    <i class="fas fa-check-circle"></i> Orçamento solicitado com sucesso!
                </h4>
                <p style="color: #22543D; margin: 0;">
                    Número do orçamento: <strong>${orcamento.id}</strong><br>
                    Em breve nossa equipe entrará em contato.
                </p>
            </div>
        `;

        this.form.insertBefore(mensagemSucesso, this.form.firstChild);

        // Remover mensagem após 5 segundos
        setTimeout(() => {
            mensagemSucesso.remove();
        }, 5000);
    }

    // Mostrar erros de validação
    mostrarErros(erros) {
        this.limparMensagens();

        // Estrutura de repetição - adicionar cada erro
        erros.forEach(erro => {
            const mensagemErro = document.createElement('div');
            mensagemErro.className = 'mensagem-erro';
            mensagemErro.innerHTML = `
                <div style="background: #FED7D7; border: 2px solid #E53E3E; border-radius: 8px; padding: 12px; margin: 8px 0;">
                    <p style="color: #742A2A; margin: 0;">
                        <i class="fas fa-exclamation-circle"></i> ${erro}
                    </p>
                </div>
            `;
            this.form.insertBefore(mensagemErro, this.form.firstChild);
        });

        // Rolagem para o topo para mostrar erros
        window.scrollTo({ top: this.form.offsetTop - 100, behavior: 'smooth' });
    }

    limparMensagens() {
        const mensagens = this.form.querySelectorAll('.mensagem-sucesso, .mensagem-erro');
        mensagens.forEach(mensagem => mensagem.remove());
    }
}

// Classe para Dashboard (funcionalidade extra)
class DashboardOrcamentos {
    constructor() {
        this.gerenciador = new GerenciadorOrcamentos();
        this.init();
    }

    init() {
        if (this.verificarSeEhDashboard()) {
            this.exibirEstatisticas();
            this.exibirOrcamentosRecentes();
        }
    }

    verificarSeEhDashboard() {
        return window.location.pathname.includes('dashboard');
    }

    exibirEstatisticas() {
        const orcamentos = this.gerenciador.listarOrcamentos();
        
        // Métodos de array: filter
        const pendentes = this.gerenciador.filtrarPorStatus('pendente').length;
        const aprovados = this.gerenciador.filtrarPorStatus('aprovado').length;
        const finalizados = this.gerenciador.filtrarPorStatus('finalizado').length;

        console.log('Estatísticas de Orçamentos:');
        console.log(`- Total: ${orcamentos.length}`);
        console.log(`- Pendentes: ${pendentes}`);
        console.log(`- Aprovados: ${aprovados}`);
        console.log(`- Finalizados: ${finalizados}`);
    }

    exibirOrcamentosRecentes() {
        const orcamentos = this.gerenciador.listarOrcamentos();
        
        // Ordenar por data (mais recentes primeiro) e pegar os 5 primeiros
        const recentes = orcamentos
            .sort((a, b) => new Date(b.data) - new Date(a.data))
            .slice(0, 5);

        console.log('Orçamentos mais recentes:');
        recentes.forEach((orcamento, index) => {
            console.log(`${index + 1}. ${orcamento.cliente} - ${orcamento.produto} (${orcamento.status})`);
        });
    }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    // Instanciar o gerenciador de formulário
    const formularioOrcamento = new FormularioOrcamento();
    
    // Instanciar dashboard (se aplicável)
    const dashboard = new DashboardOrcamentos();

    // Exemplo de uso adicional dos métodos
    demonstrarFuncionalidades();
});

// Função para demonstrar todas as funcionalidades
function demonstrarFuncionalidades() {
    console.log('=== Demonstração de Funcionalidades JavaScript ===');

    // Strings
    const exemploString = "EcoBytes - Soluções Sustentáveis";
    console.log('String original:', exemploString);
    console.log('Em maiúsculas:', exemploString.toUpperCase());
    console.log('Primeiras 10 letras:', exemploString.substring(0, 10));

    // Array
    const produtos = ['Sacolas', 'Copos', 'Canudos', 'Pratos', 'Talheres'];
    console.log('Array de produtos:', produtos);

    // Métodos de array: forEach, map, filter, find
    produtos.forEach((produto, index) => {
        console.log(`Produto ${index + 1}: ${produto}`);
    });

    const produtosMaiusculos = produtos.map(produto => produto.toUpperCase());
    console.log('Produtos em maiúsculas:', produtosMaiusculos);

    const produtosComC = produtos.filter(produto => produto.startsWith('C'));
    console.log('Produtos que começam com C:', produtosComC);

    const produtoEncontrado = produtos.find(produto => produto.includes('udos'));
    console.log('Produto encontrado:', produtoEncontrado);

    // Objetos
    const clienteExemplo = {
        nome: "João Silva",
        email: "joao@empresa.com",
        telefone: "(11) 99999-9999",
        endereco: "Rua Exemplo, 123"
    };
    console.log('Objeto cliente:', clienteExemplo);

    // Estrutura de decisão
    const orcamentos = new GerenciadorOrcamentos().listarOrcamentos();
    if (orcamentos.length > 0) {
        console.log(`Total de orçamentos no sistema: ${orcamentos.length}`);
    } else {
        console.log('Nenhum orçamento cadastrado ainda');
    }

    // Estrutura de repetição
    console.log('Listando todos os orçamentos:');
    for (let i = 0; i < Math.min(orcamentos.length, 3); i++) {
        console.log(`- ${orcamentos[i].cliente}: ${orcamentos[i].produto}`);
    }
}
document.addEventListener('DOMContentLoaded', function() {
    initializePinPoint();
});

function initializePinPoint() {
    const cepInput = document.getElementById('cep');
    const button = document.querySelector('button');
    const resultado = document.getElementById('resultado');
    
    setupEventListeners(cepInput, button);
    
    animateEntrance();
}

function setupEventListeners(cepInput, button) {

    cepInput.addEventListener('input', function(e) {
        formatCEPInput(e.target);
    });
    
    cepInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            buscarCEP();
        }
    });
    
    cepInput.addEventListener('focus', function() {
        this.parentElement.classList.add('input-focused');
    });
    
    cepInput.addEventListener('blur', function() {
        this.parentElement.classList.remove('input-focused');
    });
    
    button.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px) scale(1.02)';
    });
    
    button.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
}

function formatCEPInput(input) {
    let value = input.value.replace(/\D/g, ''); // Remove tudo que não é dígito
    
    if (value.length > 8) {
        value = value.substring(0, 8);
    }
    
    if (value.length > 5) {
        value = value.substring(0, 5) + '-' + value.substring(5);
    }
    
    input.value = value;
    
    validateCEPVisual(input, value.replace(/\D/g, ''));
}

function validateCEPVisual(input, cleanCEP) {
    const container = input.parentElement;
    
    container.classList.remove('cep-valid', 'cep-invalid');
    
    if (cleanCEP.length === 0) {
        return; 
    }
    
    if (cleanCEP.length === 8) {
        container.classList.add('cep-valid');
        input.style.borderColor = 'var(--secondary-color)';
    } else {
        container.classList.add('cep-invalid');
        input.style.borderColor = '#ef4444';
    }
}

async function buscarCEP() {
    const cepInput = document.getElementById('cep');
    const button = document.querySelector('button');
    const resultado = document.getElementById('resultado');
    
    const cep = cepInput.value.replace(/\D/g, '');
    
    if (!validateCEP(cep)) {
        showError('CEP inválido. Digite exatamente 8 números.');
        shakeInput(cepInput);
        return;
    }
    
    setLoadingState(button, true);
    clearResults(resultado);
    
    try {

        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        
        if (!response.ok) {
            throw new Error('Erro na requisição');
        }
        
        const data = await response.json();
        
        if (data.erro) {
            showError('CEP não encontrado. Verifique o número digitado.');
        } else {
            showSuccess(data);
        }
        
    } catch (error) {
        console.error('Erro ao buscar o CEP:', error);
        showError('Erro ao buscar o CEP. Verifique sua conexão e tente novamente.');
    } finally {

        setLoadingState(button, false);
    }
}

function validateCEP(cep) {
    return cep && cep.length === 8 && /^\d{8}$/.test(cep);
}


function setLoadingState(button, isLoading) {
    if (isLoading) {
        button.classList.add('loading');
        button.textContent = 'Buscando...';
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.textContent = 'Buscar';
        button.disabled = false;
    }
}

function clearResults(resultado) {
    resultado.innerHTML = '';
    resultado.classList.remove('success', 'error');
}

function showSuccess(data) {
    const resultado = document.getElementById('resultado');
    resultado.classList.add('success');
    
    const resultHTML = `
        <p style="animation-delay: 0.1s"><strong>Logradouro:</strong> ${data.logradouro || 'Não informado'}</p>
        <p style="animation-delay: 0.2s"><strong>Bairro:</strong> ${data.bairro || 'Não informado'}</p>
        <p style="animation-delay: 0.3s"><strong>Cidade:</strong> ${data.localidade || 'Não informado'}</p>
        <p style="animation-delay: 0.4s"><strong>Estado:</strong> ${data.uf || 'Não informado'}</p>
        ${data.complemento ? `<p style="animation-delay: 0.5s"><strong>Complemento:</strong> ${data.complemento}</p>` : ''}
    `;
    
    resultado.innerHTML = resultHTML;
    
    resultado.style.animation = 'fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    
    if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
    }
}

function showError(message) {
    const resultado = document.getElementById('resultado');
    resultado.classList.add('error');
    resultado.innerHTML = `<p>${message}</p>`;
    
    resultado.style.animation = 'shake 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    
    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
    }
}

function shakeInput(input) {
    input.style.animation = 'shake 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    
    setTimeout(() => {
        input.style.animation = '';
    }, 500);
}

function animateEntrance() {
    const container = document.querySelector('.container');
    const elements = container.querySelectorAll('h1, #cep, button, #resultado');
    
    elements.forEach((element, index) => {
        element.style.animationDelay = `${index * 0.2}s`;
    });
}

function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Copiado para a área de transferência!');
        });
    }
}

function showToast(message) {

    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--secondary-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        font-weight: 500;
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

document.addEventListener('click', function(e) {
    if (e.target.closest('#resultado p')) {
        const text = e.target.closest('p').textContent;
        copyToClipboard(text);
    }
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {


    });
}

window.addEventListener('online', () => {
    showToast('Conexão restaurada!');
});

window.addEventListener('offline', () => {
    showToast('Você está offline. Algumas funcionalidades podem não funcionar.');
});

document.addEventListener('keydown', function(e) {

    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('cep').focus();
    }
    
    if (e.key === 'Escape') {
        clearResults(document.getElementById('resultado'));
        document.getElementById('cep').value = '';
        document.getElementById('cep').focus();
    }
});

function addMetaTags() {
    const meta = [
        { name: 'description', content: 'PinPoint - Encontre endereços completos através do CEP de forma rápida e moderna.' },
        { name: 'keywords', content: 'CEP, endereço, busca, Brasil, código postal' },
        { property: 'og:title', content: 'PinPoint - Busca de CEP' },
        { property: 'og:description', content: 'Encontre endereços completos através do CEP' },
        { property: 'og:type', content: 'website' }
    ];
    
    meta.forEach(tag => {
        const metaTag = document.createElement('meta');
        if (tag.name) metaTag.name = tag.name;
        if (tag.property) metaTag.setAttribute('property', tag.property);
        metaTag.content = tag.content;
        document.head.appendChild(metaTag);
    });
}

addMetaTags();

function trackEvent(action, category = 'CEP Search') {

    console.log(`Event: ${category} - ${action}`);
}

function trackSuccessfulSearch(cep) {
    trackEvent(`Successful search for ${cep}`);
}

function trackError(error) {
    trackEvent(`Error: ${error}`);
}


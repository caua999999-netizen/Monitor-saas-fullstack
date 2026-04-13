import { useState, useEffect } from 'react'

function App() {
  const [monitores, setMonitores] = useState([])
  const [novaUrl, setNovaUrl] = useState("") 

  // Função que busca os dados
  const carregarMonitores = () => {
    // A MÁGICA AQUI: { cache: 'no-store' } obriga o navegador a ignorar o cache
    fetch('http://localhost:3000/monitores', { cache: 'no-store' })
      .then(resposta => resposta.json())
      .then(dados => setMonitores(dados))
      .catch(erro => console.error("Erro ao carregar:", erro))
  }

  // O efeito que cria o loop de atualização
  useEffect(() => {
    // 1. Carrega assim que a tela abre
    carregarMonitores()

    // 2. Cria o timer de 10 segundos
    const intervalo = setInterval(() => {
      carregarMonitores()
    }, 10000)

    // 3. Limpa o timer se a tela for fechada
    return () => clearInterval(intervalo)
  }, [])

  const adicionarSite = async (evento) => {
    evento.preventDefault() 

    if (!novaUrl) return alert("Digite uma URL!")

    await fetch('http://localhost:3000/monitores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: novaUrl })
    })

    setNovaUrl("") 
    carregarMonitores() 
  }

  const deletarSite = async (id) => {
    await fetch(`http://localhost:3000/monitores/${id}`, {
      method: 'DELETE'
    })
    
    carregarMonitores() 
  }

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Painel de Monitoramento 🚀</h1>
      
      <form onSubmit={adicionarSite} style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input 
          type="url" 
          placeholder="https://exemplo.com" 
          value={novaUrl}
          onChange={(e) => setNovaUrl(e.target.value)}
          style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
          required
        />
        <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Adicionar
        </button>
      </form>

      <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '20px' }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {monitores.map(monitor => (
            <li key={monitor.id} style={{ 
              marginBottom: '10px', padding: '10px', backgroundColor: '#f9f9f9', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div>
                <strong style={{ display: 'block', marginBottom: '5px' }}>{monitor.url}</strong>
                <span style={{
                  color: monitor.status === 'online' ? 'green' : (monitor.status === 'offline' ? 'red' : 'orange'),
                  fontWeight: 'bold', fontSize: '12px', textTransform: 'uppercase'
                }}>
                  ● {monitor.status}
                </span>
              </div>
              
              <button onClick={() => deletarSite(monitor.id)} style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                Excluir
              </button>
            </li>
          ))}
          {monitores.length === 0 && <p style={{ textAlign: 'center', color: '#666' }}>Nenhum site cadastrado.</p>}
        </ul>
      </div>
    </div>
  )
}

export default App
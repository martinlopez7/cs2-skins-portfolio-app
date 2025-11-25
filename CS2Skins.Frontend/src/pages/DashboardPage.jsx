import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import InventoryCharts from '../components/InventoryCharts';

function DashboardPage() {
  // --- ESTADOS (La memoria de la página) ---
  const [inventory, setInventory] = useState([]); // Tus skins guardadas
  const [catalog, setCatalog] = useState([]);     // Todas las skins de GitHub
  const [searchTerm, setSearchTerm] = useState(''); // Lo que escribes en el buscador
  const [loading, setLoading] = useState(true);   // Para mostrar "Cargando..."
  const [selectedWears, setSelectedWears] = useState({}); // Para guardar qué desgaste eliges en cada skin

  const navigate = useNavigate();

  // --- EFECTO: Se ejecuta al entrar en la página ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // 1. Pedimos el catálogo (GitHub vía Backend)
      const catalogRes = await api.get('/api/Skins');
      setCatalog(catalogRes.data);

      // 2. Pedimos tu inventario (DB + Steam vía Backend)
      const inventoryRes = await api.get('/api/Inventory');
      setInventory(inventoryRes.data);
      
    } catch (error) {
      console.error("Error cargando datos:", error);
      // Si da error de "No autorizado", mandamos al login
      if (error.response && error.response.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  // --- FUNCIÓN: Añadir Skin ---
  const handleAddSkin = async (skin) => {
      const wear = selectedWears[skin.id];
      
      if (!wear) {
        Swal.fire({ title: 'Falta el estado',
                    text: 'Selecciona un desgaste primero',
                    icon: 'warning' 
                  });
        return;
      }

      const { value: priceInput } = await Swal.fire({
        title: '¿Precio de compra original?',
        text: 'Opcional. Usa punto para decimales (ej: 12.50)',
        input: 'number',
        inputAttributes: {
        step: '0.01' 
        },
        inputPlaceholder: '0.00',
        showCancelButton: true,
        confirmButtonText: 'Añadir',
        cancelButtonText: 'Cancelar'
      });

      if (priceInput === undefined) return;

      const fullName = `${skin.name} (${wear})`;

      try {
        await api.post('/api/Inventory/add', {
          marketHashName: fullName,
          imageUrl: skin.image,
          purchasePrice: priceInput ? parseFloat(priceInput) : null 
        });
        
        const invRes = await api.get('/api/Inventory');
        setInventory(invRes.data);

        const Toast = Swal.mixin({
            toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
        Toast.fire({ icon: 'success', title: 'Skin añadida' });

      } catch (error) {
        Swal.fire('Error', 'No se pudo añadir la skin', 'error');
      }
  };

  // --- FUNCIÓN: Borrar Skin ---
  const handleDelete = async (id) => {

    const result = await Swal.fire({
        title: '¿Estás seguro?',
        text: "No podrás recuperar esta skin",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí',
        cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
        try {
            await api.delete(`/api/Inventory/${id}`);
            setInventory(inventory.filter(item => item.id !== id));

            Swal.fire(
                '¡Borrada!',
                'La skin ha sido eliminada.',
                'success'
            );
        } catch (error) {
            Swal.fire('Error', 'No se pudo borrar', 'error');
        }
    }
  };

  // --- FUNCIÓN: Calcular Valor Total ---
  const calculateTotal = () => {
    let total = 0;
    inventory.forEach(item => {
        // Limpiamos el precio (quitamos el símbolo € y cambiamos coma por punto)
        // Ej: "12,50€" -> 12.50
        if (item.price && item.price !== "N/A") {
            const cleanPrice = item.price.replace(/[^\d,.-]/g, '').replace(',', '.');
            total += parseFloat(cleanPrice);
        }
    });
    return total.toFixed(2) + '€'; // Devolvemos con 2 decimales
  };

  // --- MANEJADOR DEL SELECTOR DE WEAR ---
  const handleWearChange = (skinId, wearName) => {
    setSelectedWears(prev => ({ ...prev, [skinId]: wearName }));
  };

  // Filtrar catálogo por buscador
  const filteredCatalog = catalog.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div style={{padding: 20}}>🚀 Cargando precios de Steam en paralelo...</div>;

  // Función para pintar las ganancias/pérdidas en colores
  const renderProfit = (currentPriceString, purchasePrice) => {
    if (!purchasePrice || !currentPriceString || currentPriceString === 'N/A') return null;

    // Limpiamos el precio de Steam (quitar € y espacios)
    const currentPrice = parseFloat(currentPriceString.replace(/[^\d,.-]/g, '').replace(',', '.'));
    
    const profit = currentPrice - purchasePrice;
    const isPositive = profit >= 0;

    return (
      <div style={{ fontSize: '0.85rem', marginTop: '5px', paddingTop: '5px', borderTop: '1px dashed #ccc' }}>
        Compra: <b>{purchasePrice.toFixed(2)}€</b> <br/>
        Profit: 
        <span style={{ 
            color: isPositive ? '#28a745' : '#dc3545', 
            fontWeight: 'bold', 
            marginLeft: '5px' 
        }}>
          {isPositive ? '+' : ''}{profit.toFixed(2)}€
        </span>
      </div>
    );
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      {/* CABECERA */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #eee', paddingBottom: 10 }}>
        <h1>🔫 CS2 Inventory Manager</h1>
        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'green' }}>
            Valor Total: {calculateTotal()}
        </div>
        <button onClick={() => { localStorage.removeItem('token'); navigate('/login'); }} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', cursor: 'pointer' }}>
            Cerrar Sesión
        </button>
      </header>

      {/* --- AQUÍ INSERTAMOS LOS GRÁFICOS --- */}
      {/* Solo mostramos gráficos si hay inventario y no está cargando */}
      {!loading && inventory.length > 0 && (
          <InventoryCharts inventory={inventory} />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        
        {/* COLUMNA IZQUIERDA: MI INVENTARIO */}
        <div style={{ background: '#f8f9fa', padding: 15, borderRadius: 8 }}>
            <h2>🎒 Mi Inventario ({inventory.length})</h2>
            {inventory.length === 0 && <p>No tienes skins. ¡Añade algunas!</p>}
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {inventory.map(item => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', background: 'white', padding: 10, borderRadius: 5, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        <img src={item.imageUrl} alt="skin" style={{ width: 60, height: 40, objectFit: 'contain', marginRight: 10 }} />
                        <div style={{ flex: 1 }}>
                            <strong>{item.marketHashName}</strong>
                            <div style={{ color: item.priceFound ? 'green' : 'orange', fontWeight: 'bold' }}>
                                {item.price}
                            </div>
                            {renderProfit(item.price, item.purchasePrice)}
                        </div>
                        <button onClick={() => handleDelete(item.id)} style={{ background: 'transparent', border: '1px solid red', color: 'red', cursor: 'pointer', padding: 5 }}>🗑️</button>
                    </div>
                ))}
            </div>
        </div>

        {/* COLUMNA DERECHA: CATÁLOGO */}
        <div>
            <h2>🔎 Catálogo Global</h2>
            <input 
                type="text" 
                placeholder="Buscar skin (ej: Asiimov)..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: 10, marginBottom: 15, fontSize: 16 }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
                {filteredCatalog.map(skin => (
                    <div key={skin.id} style={{ border: '1px solid #ddd', padding: 10, borderRadius: 5, textAlign: 'center' }}>
                        <img src={skin.image} alt={skin.name} style={{ width: '100%', height: 100, objectFit: 'contain' }} />
                        <div style={{ fontWeight: 'bold', margin: '10px 0', fontSize: '0.9rem' }}>{skin.name}</div>
                        
                        {/* SELECTOR DE DESGASTE */}
                        <select 
                            style={{ width: '100%', padding: 5, marginBottom: 5 }}
                            onChange={(e) => handleWearChange(skin.id, e.target.value)}
                            defaultValue=""
                        >
                            <option value="" disabled>Elige estado...</option>
                            {skin.wears?.map(w => (
                                <option key={w.id} value={w.name}>{w.name}</option>
                            ))}
                        </select>

                        <button 
                            onClick={() => handleAddSkin(skin)}
                            style={{ width: '100%', background: '#007bff', color: 'white', border: 'none', padding: 8, cursor: 'pointer' }}
                        >
                            Añadir +
                        </button>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
}

export default DashboardPage;
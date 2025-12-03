import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import InventoryCharts from '../components/InventoryCharts';
import SkinCard from '../components/SkinCard';

function DashboardPage() {
  // --- ESTADOS (La memoria de la página) ---
  const [inventory, setInventory] = useState([]); 
  const [catalog, setCatalog] = useState([]);  
  const [searchTerm, setSearchTerm] = useState(''); 
  const [loading, setLoading] = useState(true);  
  const [selectedWears, setSelectedWears] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const catalogRes = await api.get('/api/ExternalSkins');
      setCatalog(catalogRes.data);

      const inventoryRes = await api.get('/api/Inventory');
      setInventory(inventoryRes.data);
      
    } catch (error) {
      console.error("Error cargando datos:", error);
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
        await api.post('/api/UserSkins/add', {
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
            await api.delete(`/api/UserSkins/${id}`);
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
        if (item.price && item.price !== "N/A") {
            const cleanPrice = item.price.replace(/[^\d,.-]/g, '').replace(',', '.');
            total += parseFloat(cleanPrice);
        }
    });
    return total.toFixed(2) + '€';
  };

  const handleWearChange = (skinId, wearName) => {
    setSelectedWears(prev => ({ ...prev, [skinId]: wearName }));
  };

  const filteredCatalog = catalog.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div style={{padding: 20}}>🚀 Cargando precios de Steam en paralelo...</div>;

  const renderProfit = (currentPriceString, purchasePrice) => {
    if (!purchasePrice || !currentPriceString || currentPriceString === 'N/A') return null;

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

  const getProfitElement = (currentPriceString, purchasePrice) => {
    if (!purchasePrice || !currentPriceString || currentPriceString === 'N/A') return null;
    const currentPrice = parseFloat(currentPriceString.replace(/[^\d,.-]/g, '').replace(',', '.'));
    const profit = currentPrice - purchasePrice;
    const isPositive = profit >= 0;

    return (
      <span className={`profit-tag ${isPositive ? 'positive' : 'negative'}`}>
        {isPositive ? '▲' : '▼'} {profit.toFixed(2)}€
      </span>
    );
  };

  if (loading) return <div className="container" style={{textAlign:'center', marginTop: 50}}>🚀 Cargando datos...</div>;

  return (
    <div className="container">
      
      {/* CABECERA */}
      <header>
        <div>
           <h1> Counter-Strike 2 Inventory Portfolio</h1>
        </div>
        
        <div style={{ textAlign: 'right' }}>
           <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--accent-green)' }}>
              {calculateTotal()}
           </div>
           <button className="logout-btn" onClick={() => { localStorage.removeItem('token'); navigate('/login'); }}>
              Cerrar Sesión
           </button>
        </div>
      </header>

      {/* GRÁFICOS */}
      {!loading && inventory.length > 0 && (
          <InventoryCharts inventory={inventory} />
      )}

      {/* LAYOUT PRINCIPAL: GRID RESPONSIVO */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px', marginTop: '20px' }}>
        
        {/* SECCIÓN INVENTARIO */}
        <section>
            <h2 style={{ borderLeft: '4px solid var(--accent-green)', paddingLeft: '10px' }}>
                🎒 Mi Inventario ({inventory.length})
            </h2>
            
            <div className="skins-grid">
                {inventory.map(item => (
                    <SkinCard 
                        key={item.id}
                        skin={item}
                        type="inventory"
                        onAction={() => handleDelete(item.id)}
                        profitData={getProfitElement(item.price, item.purchasePrice)}
                    />
                ))}
            </div>
            {inventory.length === 0 && <p style={{color: '#666', fontStyle: 'italic'}}>Tu inventario está vacío.</p>}
        </section>

        {/* SECCIÓN CATÁLOGO */}
        <section>
            <h2 style={{ borderLeft: '4px solid var(--accent-blue)', paddingLeft: '10px' }}>
                🔎 Catálogo Global
            </h2>
            
            <input 
                type="text" 
                placeholder="Buscar skin por nombre..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ marginBottom: '20px' }}
            />

            <div className="skins-grid">
                {filteredCatalog.slice(0, 100).map(skin => (
                    <SkinCard 
                        key={skin.id}
                        skin={skin}
                        type="catalog"
                        onAction={handleAddSkin}
                        wearOptions={skin.wears}
                        onWearChange={handleWearChange}
                    />
                ))}
            </div>
        </section>

      </div>
    </div>
  );
}

export default DashboardPage;